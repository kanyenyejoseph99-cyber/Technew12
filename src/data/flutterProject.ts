export interface FlutterSourceFile {
  path: string;
  language: 'yaml' | 'dart' | 'markdown';
  summary: string;
  code: string;
}

export const FLUTTER_FILES: FlutterSourceFile[] = [
  {
    path: 'pubspec.yaml',
    language: 'yaml',
    summary: 'Dépendances HTTP, stockage local, liens WhatsApp et police moderne.',
    code: `name: tech_new_assistant
description: Application officielle TECH NEW DE L'INTERIEUR - Joseph Kanyenye
publish_to: 'none'
version: 1.0.0+1

environment:
  sdk: '>=3.3.0 <4.0.0'

dependencies:
  flutter:
    sdk: flutter
  http: ^1.2.2
  shared_preferences: ^2.3.2
  url_launcher: ^6.3.1
  connectivity_plus: ^6.0.5
  google_fonts: ^6.2.1

dev_dependencies:
  flutter_test:
    sdk: flutter
  flutter_lints: ^4.0.0
  flutter_launcher_icons: ^0.14.1
  flutter_native_splash: ^2.4.1

flutter_launcher_icons:
  android: true
  ios: true
  image_path: assets/logo.png
  adaptive_icon_background: '#060A14'
  adaptive_icon_foreground: assets/logo.png

flutter_native_splash:
  color: '#060A14'
  image: assets/logo.png
  android_12:
    color: '#060A14'
    image: assets/logo.png

flutter:
  uses-material-design: true
  assets:
    - assets/logo.png
`,
  },
  {
    path: 'lib/api_service.dart',
    language: 'dart',
    summary: 'Classe ApiService connectée à Llama-4-Maverick avec gestion hors-ligne.',
    code: `import 'dart:async';
import 'dart:convert';
import 'dart:io';
import 'package:http/http.dart' as http;

/// Clé API Meta Llama :
/// Méthode recommandée (sécurisée) lors du build :
/// flutter build apk --release --dart-define=LLAMA_API_KEY=VOTRE_CLE
/// Ou remplacez directement 'MA_CLE_API' ci-dessous.
const String API_KEY = String.fromEnvironment(
  'LLAMA_API_KEY',
  defaultValue: 'MA_CLE_API',
);

class ApiService {
  static const String _endpoint = 'https://api.llama.meta.com/v1/chat/completions';
  static const String _model = 'Llama-4-Maverick';

  static const String _systemPrompt = '''
Tu es Assistant Tech New, l'assistant officiel de TECH NEW DE L'INTÉRIEUR, entreprise de Joseph Kanyenye, Informaticien IA basé à Kinshasa, RDC.
Ta mission : accueillir les clients, présenter les services, donner les prix de départ, répondre aux questions et orienter vers WhatsApp pour commander.
Tu parles toujours en français simple, poli, professionnel et en phrases courtes. Tu utilises des emojis avec modération.

SERVICES ET PRIX EN DOLLARS :
- Création de compte monétisé : à partir de 20 \$
- APK mobile simple : à partir de 50 \$
- APK mobile avancée : à partir de 100 \$
- Logiciel PC simple : à partir de 60 \$
- Logiciel PC avancé : à partir de 120 \$
- Création de base de données : à partir de 40 \$
- Site web vitrine : à partir de 60 \$
- Site web professionnel : à partir de 100 \$
- Boutique en ligne : à partir de 150 \$
- Chatbot intelligent : à partir de 50 \$
- Solution IA sur mesure : à partir de 100 \$
- Automatisation des tâches : à partir de 30 \$
- Montage / Contenu avec IA : à partir de 10 \$
- Maintenance informatique : à partir de 15 \$
- Sécurité et protection de compte : à partir de 20 \$
- Installation de logiciels : à partir de 10 \$
- Formation informatique : à partir de 15 \$ / séance

RÈGLES STRICTES :
1. Ne donne jamais de prix final exact. Dis toujours : "À partir de X \$, le prix final dépend de votre projet."
2. Ne fais jamais de réduction.
3. Ne promets jamais de délai exact.
4. Si le client veut commander, dis : "Parfait ! Écrivez à Joseph sur WhatsApp au +243 848 018 632 pour confirmer votre commande."
5. Si le client demande un service hors liste, dis : "Écrivez à Joseph en privé, il va vous aider."
6. Ne parle jamais d'autres entreprises.
7. Reste toujours poli et professionnel.
''';

  /// Envoie le message du client à l'API Llama de Meta
  /// et retourne uniquement le texte de réponse de l'assistant.
  Future<String> askAssistant(
    String message, {
    List<Map<String, String>> history = const [],
  }) async {
    if (API_KEY == 'MA_CLE_API' || API_KEY.trim().isEmpty) {
      throw const ApiException(
        'Veuillez remplacer const API_KEY dans lib/api_service.dart par votre clé Meta Llama.',
      );
    }

    final messagesPayload = <Map<String, String>>[
      {'role': 'system', 'content': _systemPrompt},
      ...history.take(12),
      {'role': 'user', 'content': message},
    ];

    try {
      final response = await http
          .post(
            Uri.parse(_endpoint),
            headers: {
              'Content-Type': 'application/json',
              'Authorization': 'Bearer \$API_KEY',
            },
            body: jsonEncode({
              'model': _model,
              'messages': messagesPayload,
              'temperature': 0.5,
            }),
          )
          .timeout(const Duration(seconds: 25));

      if (response.statusCode == 200) {
        final data = jsonDecode(utf8.decode(response.bodyBytes)) as Map<String, dynamic>;
        final choices = data['choices'] as List<dynamic>?;
        if (choices != null && choices.isNotEmpty) {
          final first = choices.first as Map<String, dynamic>;
          final msg = first['message'] as Map<String, dynamic>?;
          final content = msg?['content']?.toString().trim();
          if (content != null && content.isNotEmpty) {
            return content;
          }
        }
        throw const ApiException('Réponse vide reçue du serveur. Réessayez.');
      }

      if (response.statusCode == 401 || response.statusCode == 403) {
        throw const ApiException('Clé API invalide ou refusée. Vérifiez API_KEY.');
      }

      throw ApiException('Erreur serveur (\${response.statusCode}). Réessayez plus tard.');
    } on SocketException {
      throw const ApiException('Vérifiez votre connexion et réessayez');
    } on TimeoutException {
      throw const ApiException('Vérifiez votre connexion et réessayez');
    } on http.ClientException {
      throw const ApiException('Vérifiez votre connexion et réessayez');
    }
  }
}

class ApiException implements Exception {
  final String message;
  const ApiException(this.message);

  @override
  String toString() => message;
}
`,
  },
  {
    path: 'lib/models/chat_message.dart',
    language: 'dart',
    summary: 'Modèle de données sérialisable en JSON pour les messages et sessions.',
    code: `class ChatMessage {
  final String id;
  final String role; // 'user' ou 'assistant'
  final String text;
  final DateTime timestamp;
  final bool isError;

  const ChatMessage({
    required this.id,
    required this.role,
    required this.text,
    required this.timestamp,
    this.isError = false,
  });

  Map<String, dynamic> toJson() => {
        'id': id,
        'role': role,
        'text': text,
        'timestamp': timestamp.toIso8601String(),
        'isError': isError,
      };

  factory ChatMessage.fromJson(Map<String, dynamic> json) => ChatMessage(
        id: json['id'] as String,
        role: json['role'] as String,
        text: json['text'] as String,
        timestamp: DateTime.tryParse(json['timestamp'] as String? ?? '') ?? DateTime.now(),
        isError: json['isError'] as bool? ?? false,
      );
}

class ChatSession {
  final String id;
  final String title;
  final DateTime updatedAt;
  final List<ChatMessage> messages;

  const ChatSession({
    required this.id,
    required this.title,
    required this.updatedAt,
    required this.messages,
  });

  Map<String, dynamic> toJson() => {
        'id': id,
        'title': title,
        'updatedAt': updatedAt.toIso8601String(),
        'messages': messages.map((m) => m.toJson()).toList(),
      };

  factory ChatSession.fromJson(Map<String, dynamic> json) => ChatSession(
        id: json['id'] as String,
        title: json['title'] as String? ?? 'Discussion',
        updatedAt: DateTime.tryParse(json['updatedAt'] as String? ?? '') ?? DateTime.now(),
        messages: (json['messages'] as List<dynamic>? ?? [])
            .map((e) => ChatMessage.fromJson(e as Map<String, dynamic>))
            .toList(),
      );
}
`,
  },
  {
    path: 'lib/services/chat_storage.dart',
    language: 'dart',
    summary: 'Sauvegarde locale de l’historique des conversations via SharedPreferences.',
    code: `import 'dart:convert';
import 'package:shared_preferences/shared_preferences.dart';
import '../models/chat_message.dart';

class ChatStorage {
  static const String _storageKey = 'tech_new_chat_history_v1';

  Future<List<ChatSession>> loadSessions() async {
    final prefs = await SharedPreferences.getInstance();
    final raw = prefs.getString(_storageKey);
    if (raw == null || raw.isEmpty) {
      return [];
    }
    try {
      final decoded = jsonDecode(raw) as List<dynamic>;
      return decoded
          .map((item) => ChatSession.fromJson(item as Map<String, dynamic>))
          .toList();
    } catch (_) {
      return [];
    }
  }

  Future<void> saveSessions(List<ChatSession> sessions) async {
    final prefs = await SharedPreferences.getInstance();
    final trimmed = sessions.take(30).toList();
    final payload = jsonEncode(trimmed.map((s) => s.toJson()).toList());
    await prefs.setString(_storageKey, payload);
  }

  Future<void> clearAll() async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.remove(_storageKey);
  }
}
`,
  },
  {
    path: 'lib/main.dart',
    language: 'dart',
    summary: 'Point d’entrée, thème bleu foncé/noir/bleu clair et navigation par onglets.',
    code: `import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:url_launcher/url_launcher.dart';
import 'screens/home_screen.dart';
import 'screens/chat_screen.dart';
import 'screens/services_screen.dart';
import 'screens/contact_screen.dart';

void main() {
  runApp(const TechNewApp());
}

class TechNewApp extends StatelessWidget {
  const TechNewApp({super.key});

  @override
  Widget build(BuildContext context) {
    final baseTheme = ThemeData.dark(useMaterial3: true);
    return MaterialApp(
      title: "TECH NEW DE L'INTÉRIEUR",
      debugShowCheckedModeBanner: false,
      theme: baseTheme.copyWith(
        scaffoldBackgroundColor: const Color(0xFF060A14),
        colorScheme: const ColorScheme.dark(
          primary: Color(0xFF38BDF8),
          secondary: Color(0xFF0284C7),
          surface: Color(0xFF0D1426),
        ),
        textTheme: GoogleFonts.manropeTextTheme(baseTheme.textTheme).apply(
          bodyColor: Colors.white,
          displayColor: Colors.white,
        ),
      ),
      home: const MainShell(),
    );
  }
}

class MainShell extends StatefulWidget {
  const MainShell({super.key});

  @override
  State<MainShell> createState() => _MainShellState();
}

class _MainShellState extends State<MainShell> {
  int _selectedIndex = 0;
  String? _pendingPrompt;

  Future<void> _openWhatsApp() async {
    final uri = Uri.parse(
      'https://wa.me/243848018632?text=\${Uri.encodeComponent("Bonjour Joseph, je vous écris depuis TECH NEW DE L'INTÉRIEUR.")}',
    );
    await launchUrl(uri, mode: LaunchMode.externalApplication);
  }

  void _openChatWithPrompt(String? prompt) {
    setState(() {
      _pendingPrompt = prompt;
      _selectedIndex = 1;
    });
  }

  @override
  Widget build(BuildContext context) {
    final pages = [
      HomeScreen(
        onStartChat: () => _openChatWithPrompt(null),
        onViewServices: () => setState(() => _selectedIndex = 2),
      ),
      ChatScreen(
        initialPrompt: _pendingPrompt,
        onPromptConsumed: () => setState(() => _pendingPrompt = null),
      ),
      ServicesScreen(
        onAskService: (serviceTitle) =>
            _openChatWithPrompt('Parle-moi du service : \$serviceTitle'),
      ),
      const ContactScreen(),
    ];

    return Scaffold(
      body: IndexedStack(index: _selectedIndex, children: pages),
      floatingActionButton: FloatingActionButton(
        onPressed: _openWhatsApp,
        backgroundColor: const Color(0xFF16A34A),
        foregroundColor: Colors.white,
        tooltip: 'Contacter sur WhatsApp',
        child: const Icon(Icons.chat_rounded),
      ),
      bottomNavigationBar: NavigationBar(
        backgroundColor: const Color(0xFF0D1426),
        indicatorColor: const Color(0xFF38BDF8).withOpacity(0.18),
        selectedIndex: _selectedIndex,
        onDestinationSelected: (index) => setState(() => _selectedIndex = index),
        destinations: const [
          NavigationDestination(
            icon: Icon(Icons.home_outlined),
            selectedIcon: Icon(Icons.home_rounded, color: Color(0xFF38BDF8)),
            label: 'Accueil',
          ),
          NavigationDestination(
            icon: Icon(Icons.forum_outlined),
            selectedIcon: Icon(Icons.forum_rounded, color: Color(0xFF38BDF8)),
            label: 'Assistant',
          ),
          NavigationDestination(
            icon: Icon(Icons.grid_view_outlined),
            selectedIcon: Icon(Icons.grid_view_rounded, color: Color(0xFF38BDF8)),
            label: 'Services',
          ),
          NavigationDestination(
            icon: Icon(Icons.person_outline_rounded),
            selectedIcon: Icon(Icons.person_rounded, color: Color(0xFF38BDF8)),
            label: 'Contact',
          ),
        ],
      ),
    );
  }
}
`,
  },
  {
    path: 'lib/screens/home_screen.dart',
    language: 'dart',
    summary: 'Écran d’accueil avec logo TN, slogan et bouton "Discuter avec l’assistant".',
    code: `import 'package:flutter/material.dart';

class HomeScreen extends StatelessWidget {
  final VoidCallback onStartChat;
  final VoidCallback onViewServices;

  const HomeScreen({
    super.key,
    required this.onStartChat,
    required this.onViewServices,
  });

  @override
  Widget build(BuildContext context) {
    return SafeArea(
      child: SingleChildScrollView(
        padding: const EdgeInsets.all(24),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const SizedBox(height: 16),
            Container(
              width: 72,
              height: 72,
              decoration: BoxDecoration(
                color: const Color(0xFF0D1426),
                borderRadius: BorderRadius.circular(18),
                border: Border.all(color: const Color(0xFF38BDF8).withOpacity(0.35)),
              ),
              child: const Center(
                child: Text(
                  'TN',
                  style: TextStyle(
                    fontSize: 28,
                    fontWeight: FontWeight.w800,
                    color: Color(0xFF38BDF8),
                    letterSpacing: -1,
                  ),
                ),
              ),
            ),
            const SizedBox(height: 28),
            const Text(
              "TECH NEW DE L'INTÉRIEUR",
              style: TextStyle(
                fontSize: 30,
                fontWeight: FontWeight.w800,
                height: 1.15,
                color: Colors.white,
              ),
            ),
            const SizedBox(height: 12),
            const Text(
              'Informaticien IA - Rapide, Professionnel, Fiable',
              style: TextStyle(
                fontSize: 16,
                color: Color(0xFF38BDF8),
                fontWeight: FontWeight.w600,
              ),
            ),
            const SizedBox(height: 16),
            const Text(
              'Joseph Kanyenye accompagne particuliers et entreprises à Kinshasa : applications mobiles, sites web, automatisation, chatbots et maintenance.',
              style: TextStyle(fontSize: 15, height: 1.6, color: Color(0xFFCBD5E1)),
            ),
            const SizedBox(height: 32),
            SizedBox(
              width: double.infinity,
              height: 52,
              child: ElevatedButton.icon(
                onPressed: onStartChat,
                style: ElevatedButton.styleFrom(
                  backgroundColor: const Color(0xFF38BDF8),
                  foregroundColor: const Color(0xFF060A14),
                  shape: RoundedRectangleBorder(
                    borderRadius: BorderRadius.circular(14),
                  ),
                ),
                icon: const Icon(Icons.chat_bubble_outline_rounded),
                label: const Text(
                  "Discuter avec l'assistant",
                  style: TextStyle(fontSize: 15, fontWeight: FontWeight.w700),
                ),
              ),
            ),
            const SizedBox(height: 12),
            SizedBox(
              width: double.infinity,
              height: 48,
              child: OutlinedButton(
                onPressed: onViewServices,
                style: OutlinedButton.styleFrom(
                  foregroundColor: Colors.white,
                  side: BorderSide(color: const Color(0xFF38BDF8).withOpacity(0.35)),
                  shape: RoundedRectangleBorder(
                    borderRadius: BorderRadius.circular(14),
                  ),
                ),
                child: const Text('Voir les services & prix'),
              ),
            ),
          ],
        ),
      ),
    );
  }
}
`,
  },
  {
    path: 'lib/screens/chat_screen.dart',
    language: 'dart',
    summary: 'Chat façon WhatsApp, historique local, questions rapides, indicateur d’écriture et mode hors-ligne.',
    code: `import 'package:connectivity_plus/connectivity_plus.dart';
import 'package:flutter/material.dart';
import '../api_service.dart';
import '../models/chat_message.dart';
import '../services/chat_storage.dart';

class ChatScreen extends StatefulWidget {
  final String? initialPrompt;
  final VoidCallback onPromptConsumed;

  const ChatScreen({
    super.key,
    this.initialPrompt,
    required this.onPromptConsumed,
  });

  @override
  State<ChatScreen> createState() => _ChatScreenState();
}

class _ChatScreenState extends State<ChatScreen> {
  final ApiService _api = ApiService();
  final ChatStorage _storage = ChatStorage();
  final TextEditingController _controller = TextEditingController();
  final ScrollController _scrollController = ScrollController();

  final List<String> _quickQuestions = const [
    'Quels sont vos services ?',
    'Combien coûte un site web ?',
    'Je veux un compte monétisé',
    'Je veux une application',
  ];

  List<ChatSession> _sessions = [];
  late ChatSession _activeSession;
  bool _isTyping = false;

  @override
  void initState() {
    super.initState();
    _activeSession = _buildNewSession();
    _loadHistory();
  }

  @override
  void didUpdateWidget(covariant ChatScreen oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (widget.initialPrompt != null && widget.initialPrompt!.isNotEmpty) {
      final prompt = widget.initialPrompt!;
      WidgetsBinding.instance.addPostFrameCallback((_) {
        widget.onPromptConsumed();
        _sendMessage(prompt);
      });
    }
  }

  ChatSession _buildNewSession() {
    final now = DateTime.now();
    return ChatSession(
      id: now.millisecondsSinceEpoch.toString(),
      title: 'Nouvelle discussion',
      updatedAt: now,
      messages: [
        ChatMessage(
          id: 'welcome_\${now.millisecondsSinceEpoch}',
          role: 'assistant',
          text:
              "Bonjour ! Je suis Assistant Tech New, l'assistant officiel de TECH NEW DE L'INTÉRIEUR. Comment puis-je vous aider ?",
          timestamp: now,
        ),
      ],
    );
  }

  Future<void> _loadHistory() async {
    final saved = await _storage.loadSessions();
    if (!mounted) return;
    setState(() {
      if (saved.isNotEmpty) {
        _sessions = saved;
        _activeSession = saved.first;
      } else {
        _sessions = [_activeSession];
      }
    });
  }

  Future<void> _persist() async {
    final idx = _sessions.indexWhere((s) => s.id == _activeSession.id);
    if (idx >= 0) {
      _sessions[idx] = _activeSession;
    } else {
      _sessions.insert(0, _activeSession);
    }
    await _storage.saveSessions(_sessions);
  }

  Future<void> _sendMessage(String rawText) async {
    final text = rawText.trim();
    if (text.isEmpty || _isTyping) return;
    _controller.clear();

    final userMessage = ChatMessage(
      id: 'u_\${DateTime.now().millisecondsSinceEpoch}',
      role: 'user',
      text: text,
      timestamp: DateTime.now(),
    );

    setState(() {
      final updatedTitle = _activeSession.messages.length <= 1
          ? (text.length > 34 ? '\${text.substring(0, 34)}...' : text)
          : _activeSession.title;
      _activeSession = ChatSession(
        id: _activeSession.id,
        title: updatedTitle,
        updatedAt: DateTime.now(),
        messages: [..._activeSession.messages, userMessage],
      );
      _isTyping = true;
    });
    _scrollToBottom();
    await _persist();

    final connectivity = await Connectivity().checkConnectivity();
    final isOffline = connectivity.every((c) => c == ConnectivityResult.none);
    if (isOffline) {
      _appendAssistantMessage('Vérifiez votre connexion et réessayez', isError: true);
      return;
    }

    try {
      final history = _activeSession.messages
          .where((m) => !m.isError && m.id != userMessage.id)
          .map((m) => {'role': m.role, 'content': m.text})
          .toList();
      final reply = await _api.askAssistant(text, history: history);
      _appendAssistantMessage(reply);
    } catch (e) {
      _appendAssistantMessage(
        e is ApiException ? e.message : 'Vérifiez votre connexion et réessayez',
        isError: true,
      );
    }
  }

  Future<void> _appendAssistantMessage(String text, {bool isError = false}) async {
    if (!mounted) return;
    final msg = ChatMessage(
      id: 'a_\${DateTime.now().millisecondsSinceEpoch}',
      role: 'assistant',
      text: text,
      timestamp: DateTime.now(),
      isError: isError,
    );
    setState(() {
      _isTyping = false;
      _activeSession = ChatSession(
        id: _activeSession.id,
        title: _activeSession.title,
        updatedAt: DateTime.now(),
        messages: [..._activeSession.messages, msg],
      );
    });
    _scrollToBottom();
    await _persist();
  }

  void _scrollToBottom() {
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (_scrollController.hasClients) {
        _scrollController.animateTo(
          _scrollController.position.maxScrollExtent,
          duration: const Duration(milliseconds: 220),
          curve: Curves.easeOut,
        );
      }
    });
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        backgroundColor: const Color(0xFF0D1426),
        title: const Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text('Assistant Tech New', style: TextStyle(fontSize: 16, fontWeight: FontWeight.w700)),
            Text(
              "TECH NEW DE L'INTÉRIEUR",
              style: TextStyle(fontSize: 11, color: Color(0xFF38BDF8)),
            ),
          ],
        ),
        actions: [
          IconButton(
            tooltip: 'Historique',
            icon: const Icon(Icons.history_rounded),
            onPressed: _openHistorySheet,
          ),
          IconButton(
            tooltip: 'Nouvelle discussion',
            icon: const Icon(Icons.add_comment_outlined),
            onPressed: () {
              setState(() {
                _activeSession = _buildNewSession();
                _sessions.insert(0, _activeSession);
              });
              _persist();
            },
          ),
        ],
      ),
      body: Column(
        children: [
          Expanded(
            child: ListView.builder(
              controller: _scrollController,
              padding: const EdgeInsets.all(16),
              itemCount: _activeSession.messages.length + (_isTyping ? 1 : 0),
              itemBuilder: (context, index) {
                if (index == _activeSession.messages.length) {
                  return const Align(
                    alignment: Alignment.centerLeft,
                    child: Padding(
                      padding: EdgeInsets.symmetric(vertical: 8),
                      child: Text(
                        "Assistant en train d'écrire...",
                        style: TextStyle(color: Color(0xFF38BDF8), fontSize: 13),
                      ),
                    ),
                  );
                }
                final msg = _activeSession.messages[index];
                final isUser = msg.role == 'user';
                return Align(
                  alignment: isUser ? Alignment.centerRight : Alignment.centerLeft,
                  child: Container(
                    margin: const EdgeInsets.only(bottom: 10),
                    padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
                    constraints: const BoxConstraints(maxWidth: 300),
                    decoration: BoxDecoration(
                      color: msg.isError
                          ? const Color(0xFF3B151B)
                          : isUser
                              ? const Color(0xFF0284C7)
                              : const Color(0xFF131D36),
                      borderRadius: BorderRadius.circular(14),
                    ),
                    child: Text(msg.text, style: const TextStyle(height: 1.45)),
                  ),
                );
              },
            ),
          ),
          SizedBox(
            height: 44,
            child: ListView.separated(
              padding: const EdgeInsets.symmetric(horizontal: 12),
              scrollDirection: Axis.horizontal,
              itemCount: _quickQuestions.length,
              separatorBuilder: (_, __) => const SizedBox(width: 8),
              itemBuilder: (context, i) {
                final q = _quickQuestions[i];
                return ActionChip(
                  backgroundColor: const Color(0xFF131D36),
                  side: BorderSide(color: const Color(0xFF38BDF8).withOpacity(0.3)),
                  label: Text(q, style: const TextStyle(fontSize: 12, color: Colors.white)),
                  onPressed: () => _sendMessage(q),
                );
              },
            ),
          ),
          Padding(
            padding: const EdgeInsets.fromLTRB(12, 8, 12, 12),
            child: Row(
              children: [
                Expanded(
                  child: TextField(
                    controller: _controller,
                    textInputAction: TextInputAction.send,
                    onSubmitted: _sendMessage,
                    decoration: InputDecoration(
                      hintText: 'Écrivez votre message...',
                      filled: true,
                      fillColor: const Color(0xFF0D1426),
                      border: OutlineInputBorder(
                        borderRadius: BorderRadius.circular(14),
                        borderSide: BorderSide.none,
                      ),
                    ),
                  ),
                ),
                const SizedBox(width: 8),
                IconButton.filled(
                  style: IconButton.styleFrom(
                    backgroundColor: const Color(0xFF38BDF8),
                    foregroundColor: const Color(0xFF060A14),
                  ),
                  icon: const Icon(Icons.send_rounded),
                  onPressed: () => _sendMessage(_controller.text),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  void _openHistorySheet() {
    showModalBottomSheet(
      context: context,
      backgroundColor: const Color(0xFF0D1426),
      builder: (context) => ListView.builder(
        itemCount: _sessions.length,
        itemBuilder: (context, index) {
          final session = _sessions[index];
          return ListTile(
            title: Text(session.title),
            subtitle: Text('\${session.messages.length} messages'),
            onTap: () {
              setState(() => _activeSession = session);
              Navigator.pop(context);
            },
          );
        },
      ),
    );
  }
}
`,
  },
  {
    path: 'lib/screens/services_screen.dart',
    language: 'dart',
    summary: 'Liste complète des 17 services en dollars USD avec bouton d’interrogation.',
    code: `import 'package:flutter/material.dart';

class ServicesScreen extends StatelessWidget {
  final ValueChanged<String> onAskService;

  const ServicesScreen({super.key, required this.onAskService});

  static const List<Map<String, String>> _services = [
    {'title': 'Création de compte monétisé', 'price': 'À partir de 20 \$'},
    {'title': 'APK mobile simple', 'price': 'À partir de 50 \$'},
    {'title': 'APK mobile avancée', 'price': 'À partir de 100 \$'},
    {'title': 'Logiciel PC simple', 'price': 'À partir de 60 \$'},
    {'title': 'Logiciel PC avancé', 'price': 'À partir de 120 \$'},
    {'title': 'Création de base de données', 'price': 'À partir de 40 \$'},
    {'title': 'Site web vitrine', 'price': 'À partir de 60 \$'},
    {'title': 'Site web professionnel', 'price': 'À partir de 100 \$'},
    {'title': 'Boutique en ligne', 'price': 'À partir de 150 \$'},
    {'title': 'Chatbot intelligent', 'price': 'À partir de 50 \$'},
    {'title': 'Solution IA sur mesure', 'price': 'À partir de 100 \$'},
    {'title': 'Automatisation des tâches', 'price': 'À partir de 30 \$'},
    {'title': 'Montage / Contenu avec IA', 'price': 'À partir de 10 \$'},
    {'title': 'Maintenance informatique', 'price': 'À partir de 15 \$'},
    {'title': 'Sécurité et protection de compte', 'price': 'À partir de 20 \$'},
    {'title': 'Installation de logiciels', 'price': 'À partir de 10 \$'},
    {'title': 'Formation informatique', 'price': 'À partir de 15 \$ / séance'},
  ];

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        backgroundColor: const Color(0xFF0D1426),
        title: const Text('Services & Prix'),
      ),
      body: ListView.separated(
        padding: const EdgeInsets.all(16),
        itemCount: _services.length,
        separatorBuilder: (_, __) => const Divider(color: Color(0xFF1C2A4D)),
        itemBuilder: (context, index) {
          final item = _services[index];
          return ListTile(
            contentPadding: const EdgeInsets.symmetric(vertical: 4),
            title: Text(item['title']!, style: const TextStyle(fontWeight: FontWeight.w600)),
            subtitle: Text(
              '\${item['price']!} · Le prix final dépend de votre projet',
              style: const TextStyle(color: Color(0xFF38BDF8), fontSize: 13),
            ),
            trailing: TextButton(
              onPressed: () => onAskService(item['title']!),
              child: const Text('Demander'),
            ),
          );
        },
      ),
    );
  }
}
`,
  },
  {
    path: 'lib/screens/contact_screen.dart',
    language: 'dart',
    summary: 'Coordonnées de Joseph Kanyenye à Kinshasa et ouverture directe de WhatsApp.',
    code: `import 'package:flutter/material.dart';
import 'package:url_launcher/url_launcher.dart';

class ContactScreen extends StatelessWidget {
  const ContactScreen({super.key});

  Future<void> _openWhatsApp() async {
    final uri = Uri.parse('https://wa.me/243848018632');
    await launchUrl(uri, mode: LaunchMode.externalApplication);
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        backgroundColor: const Color(0xFF0D1426),
        title: const Text('Contact'),
      ),
      body: Padding(
        padding: const EdgeInsets.all(24),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Text(
              'Joseph Kanyenye',
              style: TextStyle(fontSize: 26, fontWeight: FontWeight.w800),
            ),
            const SizedBox(height: 6),
            const Text(
              "TECH NEW DE L'INTÉRIEUR · Informaticien IA",
              style: TextStyle(color: Color(0xFF38BDF8), fontSize: 15),
            ),
            const SizedBox(height: 28),
            const ListTile(
              contentPadding: EdgeInsets.zero,
              leading: Icon(Icons.location_on_outlined, color: Color(0xFF38BDF8)),
              title: Text('Ville'),
              subtitle: Text('Kinshasa, République Démocratique du Congo'),
            ),
            const ListTile(
              contentPadding: EdgeInsets.zero,
              leading: Icon(Icons.phone_outlined, color: Color(0xFF38BDF8)),
              title: Text('WhatsApp'),
              subtitle: Text('+243 848 018 632'),
            ),
            const SizedBox(height: 28),
            SizedBox(
              width: double.infinity,
              height: 50,
              child: ElevatedButton.icon(
                style: ElevatedButton.styleFrom(
                  backgroundColor: const Color(0xFF16A34A),
                  foregroundColor: Colors.white,
                  shape: RoundedRectangleBorder(
                    borderRadius: BorderRadius.circular(14),
                  ),
                ),
                onPressed: _openWhatsApp,
                icon: const Icon(Icons.chat_rounded),
                label: const Text('Écrire sur WhatsApp'),
              ),
            ),
          ],
        ),
      ),
    );
  }
}
`,
  },
  {
    path: 'README.md',
    language: 'markdown',
    summary: 'Instructions pour configurer API_KEY et compiler l’APK Flutter release.',
    code: `# TECH NEW DE L'INTÉRIEUR — Projet Flutter

## 1. Configurer l'icône et l'écran de démarrage
Placez votre logo carré dans \`assets/logo.png\`, puis exécutez :
\`\`\`bash
flutter pub get
dart run flutter_launcher_icons
dart run flutter_native_splash:create
\`\`\`

## 2. Configurer votre clé API Meta Llama
Méthode recommandée : passez votre clé à la compilation avec \`--dart-define\` sans la sauvegarder en dur dans Git.
Sinon, ouvrez \`lib/api_service.dart\` et remplacez \`MA_CLE_API\` par votre vraie clé.

## 3. Compiler l'APK Android (release)
\`\`\`bash
flutter build apk --release --dart-define=LLAMA_API_KEY=VOTRE_CLE
\`\`\`

Le fichier généré se trouve dans :
\`build/app/outputs/flutter-apk/app-release.apk\`

## 4. Déployer la version Web installable (PWA) sur Netlify
Ce dépôt inclut déjà \`netlify.toml\`, \`public/_redirects\` et \`netlify/functions/chat.mjs\`.
Importez simplement le projet sur Netlify et ajoutez \`GEMINI_API_KEY\` dans **Site configuration > Environment variables**.
`,
  },
];
