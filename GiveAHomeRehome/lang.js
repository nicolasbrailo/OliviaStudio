// ===========================
// LANGUAGES: EVERYONE TALKS IN THE LANGUAGE YOU PICK
// ===========================
// Owner asked: options "shows different languages that you can change to and
// everyone talks like that, Elly and your character etc.". Chosen in ⚙️
// Options (pause menu or title screen), saved in giveAHomeRehome.lang.
// Every speech bubble (keeperSay, partnerSay, townSay, the townsfolk's own
// lines, Rosa) and incoming phone texts go through `tr()`: a phrase + word
// dictionary (below) — not a perfect translator, but everyone speaks that
// language. Names and emojis stay as they are; unknown words stay English.

const LANGS = [
    ['en', '🇬🇧', 'English'], ['es', '🇪🇸', 'Español'], ['fr', '🇫🇷', 'Français'],
    ['de', '🇩🇪', 'Deutsch'], ['it', '🇮🇹', 'Italiano'], ['pt', '🇵🇹', 'Português']
];
let lang = 'en';
try { lang = localStorage.getItem('giveAHomeRehome.lang') || 'en'; } catch (e) { /* ignore */ }
function setLang(code) { lang = code; try { localStorage.setItem('giveAHomeRehome.lang', code); } catch (e) { /* ignore */ } retranslateAll(); }

// english | es | fr | de | it | pt   (phrases first: longest match wins)
const LANG_TABLE = `
play with friends|jugar con amigos|jouer avec des amis|mit Freunden spielen|gioca con gli amici|jogar com amigos
start a game and invite friends|empieza una partida e invita a amigos|lance une partie et invite des amis|starte ein Spiel und lade Freunde ein|inizia una partita e invita gli amici|comece um jogo e convide amigos
join a friend's game|unirse a la partida de un amigo|rejoindre la partie d'un ami|bei einem Freund mitspielen|unisciti alla partita di un amico|entrar no jogo de um amigo
just hang out|solo pasar el rato|juste traîner|einfach abhängen|solo stare insieme|só passear
lifeguard beach|playa del socorrista|plage du sauveteur|Rettungsschwimmer-Strand|spiaggia del bagnino|praia do salva-vidas
police station|comisaría|commissariat|Polizeiwache|stazione di polizia|delegacia
police officer|policía|policier|Polizist|poliziotto|policial
your invite code|tu código de invitación|ton code d'invitation|dein Einladungscode|il tuo codice invito|seu código de convite
copy the invite link|copiar el enlace|copier le lien|Link kopieren|copia il link|copiar o link
leave the game|salir de la partida|quitter la partie|Spiel verlassen|esci dalla partita|sair do jogo
waiting for friends|esperando a los amigos|on attend les amis|warte auf Freunde|aspettando gli amici|esperando os amigos
here with you|aquí contigo|ici avec toi|hier mit dir|qui con te|aqui com você
type your friend's code|escribe el código de tu amigo|tape le code de ton ami|tippe den Code deines Freundes|scrivi il codice del tuo amico|digite o código do seu amigo
friends you know in real life|amigos que conoces en la vida real|amis que tu connais en vrai|Freunden, die du wirklich kennst|amici che conosci davvero|amigos que você conhece de verdade
only give your code to|da tu código solo a|donne ton code seulement à|gib deinen Code nur|dai il tuo codice solo ad|só dê seu código para
how to play|cómo jugar|comment jouer|Spielanleitung|come si gioca|como jogar
new game|partida nueva|nouvelle partie|neues Spiel|nuova partita|novo jogo
full screen|pantalla completa|plein écran|Vollbild|schermo intero|tela cheia
room view|vista de la habitación|vue de la pièce|Raumansicht|vista stanza|visão do quarto
press esc to carry on|pulsa Esc para seguir|appuie sur Échap pour continuer|drück Esc zum Weiterspielen|premi Esc per continuare|aperte Esc para continuar
end shift|terminar turno|fin du service|Schicht beenden|fine turno|terminar turno
on duty|de servicio|en service|im Dienst|in servizio|de plantão
you helped|has ayudado|tu as aidé|du hast geholfen|hai aiutato|você ajudou
all quiet|todo tranquilo|tout est calme|alles ruhig|tutto tranquillo|tudo calmo
keep watch|vigila|garde l'œil ouvert|pass auf|stai attento|fique de olho
be a lifeguard|sé socorrista|sois sauveteur|sei Rettungsschwimmer|fai il bagnino|seja salva-vidas
be a police officer|sé policía|sois policier|sei Polizist|fai il poliziotto|seja policial
to do|por hacer|à faire|zu tun|da fare|a fazer
walk to the|camina hasta el|va jusqu'au|geh zum|cammina fino al|ande até o
next|siguiente|prochain|nächste|prossimo|próximo
resume|seguir|reprendre|weiter|riprendi|continuar
continue|continuar|continuer|weiter|continua|continuar
options|opciones|options|Optionen|opzioni|opções
servers|servidores|serveurs|Server|server|servidores
leave|salir|quitter|verlassen|esci|sair
paused|en pausa|en pause|pausiert|in pausa|pausado
sound|sonido|son|Ton|suono|som
camera|cámara|caméra|Kamera|telecamera|câmera
language|idioma|langue|Sprache|lingua|idioma
back|atrás|retour|zurück|indietro|voltar
join|unirse|rejoindre|beitreten|unisciti|entrar
invite|invitar|inviter|einladen|invita|convidar
code|código|code|Code|codice|código
players|jugadores|joueurs|Spieler|giocatori|jogadores
player|jugador|joueur|Spieler|giocatore|jogador
playroom|cuarto de juegos|salle de jeux|Spielzimmer|stanza dei giochi|sala de brincar
dining|comedor|salle à manger|Esszimmer|sala da pranzo|sala de jantar
garden|jardín|jardin|Garten|giardino|jardim
reception|recepción|accueil|Empfang|reception|recepção
upstairs|arriba|en haut|oben|di sopra|lá em cima
keeper|cuidadora|soigneuse|Pflegerin|custode|cuidadora
street|calle|rue|Straße|strada|rua
high street|calle mayor|grand-rue|Hauptstraße|corso|rua principal
airport|aeropuerto|aéroport|Flughafen|aeroporto|aeroporto
beach|playa|plage|Strand|spiaggia|praia
barn|granero|grange|Scheune|fienile|celeiro
paddock|prado|enclos|Koppel|recinto|pasto
reptiles|reptiles|reptiles|Reptilien|rettili|répteis
aquarium|acuario|aquarium|Aquarium|acquario|aquário
small pets|mascotas pequeñas|petits animaux|Kleintiere|piccoli animali|pets pequenos
bathroom|baño|salle de bain|Badezimmer|bagno|banheiro
lounge|salón|salon|Wohnzimmer|salotto|sala de estar
office|oficina|bureau|Büro|ufficio|escritório
clothes|ropa|vêtements|Kleidung|vestiti|roupas
post|correos|poste|Post|posta|correio
post office|correos|bureau de poste|Postamt|ufficio postale|correio
police|policía|police|Polizei|polizia|polícia
café|café|café|Café|caffè|café
feed|dar de comer a|nourrir|füttern|dai da mangiare a|alimentar
fill|llenar|remplir|füllen|riempi|encher
bowls|cuencos|gamelles|Näpfe|ciotole|tigelas
put out fresh hay|pon heno fresco|mets du foin frais|leg frisches Heu hin|metti fieno fresco|coloque feno fresco
tidy|ordenar|ranger|aufräumen|riordina|arrumar
toys|juguetes|jouets|Spielzeug|giocattoli|brinquedos
chewed|mordidos|mâchouillés|zerkaute|masticati|mordidos
file|archivar|classer|ablegen|archivia|arquivar
forms|formularios|formulaires|Formulare|moduli|formulários
pick up|recoger|ramasser|aufheben|raccogli|pegar
chop|cortar|couper|schneiden|taglia|cortar
fresh|frescas|frais|frisch|fresche|frescos
veggies|verduras|légumes|Gemüse|verdure|legumes
breakfast time|hora del desayuno|l'heure du petit-déjeuner|Frühstückszeit|ora di colazione|hora do café da manhã
lunch time|hora de comer|l'heure du déjeuner|Mittagszeit|ora di pranzo|hora do almoço
dinner time|hora de cenar|l'heure du dîner|Abendessenszeit|ora di cena|hora do jantar
afternoon snack|merienda|goûter|Nachmittagssnack|merenda|lanche da tarde
playroom|cuarto de juegos|salle de jeux|Spielzimmer|stanza dei giochi|sala de brincar
mon|lun|lun|Mo|lun|seg
tue|mar|mar|Di|mar|ter
wed|mié|mer|Mi|mer|qua
thu|jue|jeu|Do|gio|qui
fri|vie|ven|Fr|ven|sex
jan|ene|janv|Jan|gen|jan
feb|feb|févr|Feb|feb|fev
mar|mar|mars|März|mar|mar
apr|abr|avr|Apr|apr|abr
jun|jun|juin|Jun|giu|jun
jul|jul|juil|Jul|lug|jul
aug|ago|août|Aug|ago|ago
sep|sep|sept|Sep|set|set
oct|oct|oct|Okt|ott|out
nov|nov|nov|Nov|nov|nov
dec|dic|déc|Dez|dic|dez
messages|mensajes|messages|Nachrichten|messaggi|mensagens
upgrades|mejoras|améliorations|Upgrades|miglioramenti|melhorias
price|precio|prix|Preis|prezzo|preço
do you want to buy it|¿quieres comprarlo|tu veux l'acheter|willst du es kaufen|vuoi comprarlo|quer comprar
wear it|ponérmelo|le porter|anziehen|indossalo|vestir
surprise me|sorpréndeme|surprends-moi|überrasch mich|sorprendimi|me surpreenda
top|parte de arriba|haut|Oberteil|maglia|blusa
bottoms|parte de abajo|bas|Hose|pantaloni|calça
colour|color|couleur|Farbe|colore|cor
hat|sombrero|chapeau|Hut|cappello|chapéu
glasses|gafas|lunettes|Brille|occhiali|óculos
age|edad|âge|Alter|età|idade
boy|chico|garçon|Junge|ragazzo|menino
girl|chica|fille|Mädchen|ragazza|menina
male|chico|garçon|Junge|maschio|menino
female|chica|fille|Mädchen|femmina|menina
random|al azar|au hasard|zufällig|a caso|aleatório
done|hecho|fini|fertig|fatto|pronto
personality|personalidad|personnalité|Persönlichkeit|personalità|personalidade
skin|piel|peau|Haut|pelle|pele
hair|pelo|cheveux|Haare|capelli|cabelo
style|estilo|style|Stil|stile|estilo
uniform|uniforme|uniforme|Uniform|divisa|uniforme
outfit|ropa|tenue|Outfit|vestito|roupa
beard|barba|barbe|Bart|barba|barba
cheerful|alegre|joyeux|fröhlich|allegro|alegre
calm|tranquila|calme|ruhig|calmo|calma
energetic|enérgica|énergique|energisch|energico|enérgica
shy|tímida|timide|schüchtern|timido|tímida
grumpy|gruñona|grognon|grummelig|brontolone|rabugenta
cupboard|armario|placard|Schrank|armadio|armário
food|comida|nourriture|Futter|cibo|comida
toy|juguete|jouet|Spielzeug|giocattolo|brinquedo
basket|cesta|panier|Korb|cesto|cesta
broom|escoba|balai|Besen|scopa|vassoura
scoop|pala|pelle|Schaufel|paletta|pá
hand|mano|main|Hand|mano|mão
wall|pared|mur|Wand|muro|parede
shelves|estantes|étagères|Regale|scaffali|prateleiras
rails|percheros|portants|Stangen|stender|araras
click|haz clic en|clique sur|klick auf|clicca|clique em
anything|cualquier cosa|n'importe quoi|irgendwas|qualsiasi cosa|qualquer coisa
ground|suelo|sol|Boden|terra|chão
arrow keys|flechas|flèches|Pfeiltasten|frecce|setas
around|por|autour de|herum|in giro per|por
the ground|el suelo|le sol|den Boden|il terreno|o chão
use|usa|utilise|benutze|usa|use
walk|caminar|marcher|laufen|camminare|andar
adopted|adoptado|adopté|adoptiert|adottato|adotado
boyfriend|novio|copain|Freund|fidanzato|namorado
eyes|ojos|yeux|Augen|occhi|olhos
welcome to the adoption centre|bienvenido al centro de adopción|bienvenue au centre d'adoption|willkommen im Tierheim|benvenuto al centro adozioni|bem-vindo ao centro de adoção
the adoption centre|el centro de adopción|le centre d'adoption|das Tierheim|il centro adozioni|o centro de adoção
adoption centre|centro de adopción|centre d'adoption|Tierheim|centro adozioni|centro de adoção
welcome to|bienvenido a|bienvenue à|willkommen in|benvenuto a|bem-vindo a
welcome|bienvenido|bienvenue|willkommen|benvenuto|bem-vindo
i love the|me encantan los|j'adore les|ich liebe die|adoro i|eu amo os
i love|me encanta|j'adore|ich liebe|adoro|eu amo
you've earned|has ganado|tu as gagné|du hast verdient|hai guadagnato|você ganhou
have earned|has ganado|as gagné|hast verdient|hai guadagnato|ganhou
earned|ganado|gagné|verdient|guadagnato|ganhou
the cats|los gatos|les chats|die Katzen|i gatti|os gatos
the dogs|los perros|les chiens|die Hunde|i cani|os cachorros
the animals|los animales|les animaux|die Tiere|gli animali|os animais
the kittens|los gatitos|les chatons|die Kätzchen|i gattini|os gatinhos
to the|al|au|zum|al|ao
in the|en el|dans le|im|nel|no
on the|en el|sur le|auf dem|sul|no
of the|del|du|des|del|do
for you|para ti|pour toi|für dich|per te|para você
thank you so much|muchísimas gracias|merci beaucoup|vielen Dank|grazie mille|muito obrigada
how do i look|cómo me veo|de quoi j'ai l'air|wie sehe ich aus|come sto|como estou
i don't know|no sé|je ne sais pas|ich weiß nicht|non lo so|não sei
what are you doing|qué haces|qu'est-ce que tu fais|was machst du|cosa fai|o que você está fazendo
good morning|buenos días|bonjour|guten Morgen|buongiorno|bom dia
good night|buenas noches|bonne nuit|gute Nacht|buona notte|boa noite
goodnight|buenas noches|bonne nuit|gute Nacht|buona notte|boa noite
sweet dreams|dulces sueños|fais de beaux rêves|süße Träume|sogni d'oro|bons sonhos
good afternoon|buenas tardes|bon après-midi|guten Tag|buon pomeriggio|boa tarde
good evening|buenas tardes|bonsoir|guten Abend|buonasera|boa noite
thank you|gracias|merci|danke|grazie|obrigada
thanks|gracias|merci|danke|grazie|obrigada
how are you|cómo estás|comment ça va|wie geht's|come stai|como estás
how about you|y tú|et toi|und du|e tu|e tu
and you|y tú|et toi|und du|e tu|e tu
i love you|te quiero|je t'aime|ich liebe dich|ti amo|eu te amo
love you|te quiero|je t'aime|hab dich lieb|ti voglio bene|te amo
love you too|yo también te quiero|moi aussi je t'aime|ich dich auch|anch'io ti amo|também te amo
miss you|te echo de menos|tu me manques|ich vermisse dich|mi manchi|sinto sua falta
see you soon|hasta pronto|à bientôt|bis bald|a presto|até logo
see you later|hasta luego|à plus tard|bis später|a dopo|até mais
see you|nos vemos|à plus|bis dann|ci vediamo|até
happy birthday|feliz cumpleaños|joyeux anniversaire|alles Gute zum Geburtstag|buon compleanno|feliz aniversário
merry christmas|feliz navidad|joyeux Noël|frohe Weihnachten|buon Natale|feliz Natal
happy new year|feliz año nuevo|bonne année|frohes neues Jahr|buon anno|feliz ano novo
trick or treat|truco o trato|des bonbons ou un sort|Süßes oder Saures|dolcetto o scherzetto|doces ou travessuras
of course|claro|bien sûr|natürlich|certo|claro
no problem|no pasa nada|pas de problème|kein Problem|nessun problema|sem problema
no worries|tranquilo|pas de souci|keine Sorge|tranquillo|tranquilo
come and eat|ven a comer|viens manger|komm essen|vieni a mangiare|vem comer
is ready|está listo|est prêt|ist fertig|è pronto|está pronto
are ready|están listos|sont prêts|sind fertig|sono pronti|estão prontos
let's go|vamos|allons-y|los geht's|andiamo|vamos
let's|vamos a|allons|lass uns|andiamo a|vamos
what a lovely day|qué día tan bonito|quelle belle journée|was für ein schöner Tag|che bella giornata|que dia lindo
i'm|estoy|je suis|ich bin|sono|estou
you're|eres|tu es|du bist|sei|você é
it's|es|c'est|es ist|è|é
that's|eso es|c'est|das ist|è|isso é
what's|qué es|qu'est-ce que|was ist|cos'è|o que é
don't|no|ne pas|nicht|non|não
can't|no puedo|je ne peux pas|kann nicht|non posso|não posso
i'll|yo|je vais|ich werde|io|eu vou
we're|estamos|nous sommes|wir sind|siamo|estamos
i've|he|j'ai|ich habe|ho|eu tenho
hello|hola|bonjour|hallo|ciao|olá
hi|hola|salut|hi|ciao|oi
hey|eh|hé|hey|ehi|ei
hiya|hola|coucou|hallo|ciao|oi
bye|adiós|au revoir|tschüss|ciao|tchau
yes|sí|oui|ja|sì|sim
yeah|sí|ouais|ja|sì|sim
no|no|non|nein|no|não
please|por favor|s'il te plaît|bitte|per favore|por favor
sorry|perdón|pardon|Entschuldigung|scusa|desculpa
oops|uy|oups|hoppla|ops|opa
wow|guau|waouh|wow|wow|uau
yay|bien|youpi|juhu|evviva|eba
yum|ñam|miam|lecker|gnam|nham
mmm|mmm|mmm|mmm|mmm|mmm
oh|oh|oh|oh|oh|oh
i|yo|je|ich|io|eu
me|me|moi|mich|me|me
my|mi|mon|mein|mio|meu
mine|mío|à moi|meins|mio|meu
you|tú|tu|du|tu|você
your|tu|ton|dein|tuo|seu
yours|tuyo|à toi|deins|tuo|seu
he|él|il|er|lui|ele
she|ella|elle|sie|lei|ela
we|nosotros|nous|wir|noi|nós
our|nuestro|notre|unser|nostro|nosso
they|ellos|ils|sie|loro|eles
them|ellos|eux|sie|loro|eles
it|eso|ça|es|esso|isso
this|esto|ce|dies|questo|isso
that|eso|ça|das|quello|isso
these|estos|ces|diese|questi|estes
here|aquí|ici|hier|qui|aqui
there|allí|là|dort|lì|lá
the|el|le|der|il|o
a|un|un|ein|un|um
an|un|un|ein|un|um
and|y|et|und|e|e
or|o|ou|oder|o|ou
but|pero|mais|aber|ma|mas
so|tan|si|so|così|tão
very|muy|très|sehr|molto|muito
really|de verdad|vraiment|wirklich|davvero|mesmo
too|también|aussi|auch|anche|também
not|no|pas|nicht|non|não
all|todos|tous|alle|tutti|todos
everyone|todos|tout le monde|alle|tutti|todos
everything|todo|tout|alles|tutto|tudo
something|algo|quelque chose|etwas|qualcosa|algo
nothing|nada|rien|nichts|niente|nada
more|más|plus|mehr|più|mais
much|mucho|beaucoup|viel|molto|muito
lots|muchos|plein|viele|tanti|muitos
little|pequeño|petit|klein|piccolo|pequeno
big|grande|grand|groß|grande|grande
new|nuevo|nouveau|neu|nuovo|novo
best|mejor|meilleur|beste|migliore|melhor
better|mejor|mieux|besser|meglio|melhor
good|bueno|bon|gut|buono|bom
great|genial|génial|toll|fantastico|ótimo
nice|bonito|sympa|schön|carino|legal
lovely|precioso|charmant|wunderschön|bellissimo|lindo
beautiful|hermoso|magnifique|wunderschön|bellissimo|lindo
pretty|bonita|jolie|hübsch|carina|bonita
cute|mono|mignon|süß|carino|fofo
amazing|increíble|incroyable|unglaublich|incredibile|incrível
perfect|perfecto|parfait|perfekt|perfetto|perfeito
happy|feliz|heureux|glücklich|felice|feliz
sad|triste|triste|traurig|triste|triste
tired|cansado|fatigué|müde|stanco|cansado
hungry|hambre|faim|hungrig|fame|fome
cold|frío|froid|kalt|freddo|frio
hot|caliente|chaud|heiß|caldo|quente
warm|cálido|chaud|warm|caldo|quente
funny|gracioso|drôle|lustig|divertente|engraçado
busy|ocupado|occupé|beschäftigt|impegnato|ocupado
ready|listo|prêt|fertig|pronto|pronto
fast|rápido|vite|schnell|veloce|rápido
quiet|tranquilo|calme|ruhig|tranquillo|calmo
clean|limpio|propre|sauber|pulito|limpo
mess|desorden|désordre|Chaos|disordine|bagunça
dirty|sucio|sale|schmutzig|sporco|sujo
is|es|est|ist|è|é
are|son|sont|sind|sono|são
am|soy|suis|bin|sono|sou
was|era|était|war|era|era
be|ser|être|sein|essere|ser
have|tener|avoir|haben|avere|ter
has|tiene|a|hat|ha|tem
had|tenía|avait|hatte|aveva|tinha
do|hacer|faire|machen|fare|fazer
did|hizo|a fait|machte|ha fatto|fez
can|puedo|peux|kann|posso|posso
will|voy a|vais|werde|farò|vou
would|querría|voudrais|würde|vorrei|gostaria
want|quiero|veux|will|voglio|quero
need|necesito|besoin|brauche|ho bisogno|preciso
like|gusta|aime|mag|piace|gosto
love|amor|amour|Liebe|amore|amor
look|mira|regarde|schau|guarda|olha
see|ver|voir|sehen|vedere|ver
know|sé|sais|weiß|so|sei
think|creo|pense|denke|penso|acho
go|ir|aller|gehen|andare|ir
going|voy|vais|gehe|vado|vou
come|ven|viens|komm|vieni|vem
coming|viene|arrive|kommt|arriva|vindo
get|coger|prendre|holen|prendere|pegar
got|tengo|ai|habe|ho|tenho
make|hacer|faire|machen|fare|fazer
made|hecho|fait|gemacht|fatto|feito
eat|comer|manger|essen|mangiare|comer
drink|beber|boire|trinken|bere|beber
play|jugar|jouer|spielen|giocare|brincar
sleep|dormir|dormir|schlafen|dormire|dormir
work|trabajo|travail|Arbeit|lavoro|trabalho
help|ayuda|aide|Hilfe|aiuto|ajuda
buy|comprar|acheter|kaufen|comprare|comprar
give|dar|donner|geben|dare|dar
take|toma|prends|nimm|prendi|pega
wait|espera|attends|warte|aspetta|espera
stop|para|arrête|stopp|ferma|para
try|probar|essayer|versuchen|provare|tentar
find|encontrar|trouver|finden|trovare|encontrar
feel|siento|sens|fühle|sento|sinto
say|decir|dire|sagen|dire|dizer
said|dijo|a dit|sagte|ha detto|disse
call|llamar|appeler|anrufen|chiamare|ligar
clean up|limpiar|nettoyer|aufräumen|pulire|limpar
open|abrir|ouvrir|öffnen|aprire|abrir
what|qué|quoi|was|cosa|o que
who|quién|qui|wer|chi|quem
where|dónde|où|wo|dove|onde
when|cuándo|quand|wann|quando|quando
why|por qué|pourquoi|warum|perché|por que
how|cómo|comment|wie|come|como
which|cuál|quel|welche|quale|qual
now|ahora|maintenant|jetzt|adesso|agora
today|hoy|aujourd'hui|heute|oggi|hoje
tomorrow|mañana|demain|morgen|domani|amanhã
tonight|esta noche|ce soir|heute Abend|stasera|hoje à noite
later|luego|plus tard|später|dopo|depois
soon|pronto|bientôt|bald|presto|logo
again|otra vez|encore|nochmal|ancora|de novo
always|siempre|toujours|immer|sempre|sempre
never|nunca|jamais|nie|mai|nunca
time|hora|l'heure|Zeit|ora|hora
day|día|jour|Tag|giorno|dia
night|noche|nuit|Nacht|notte|noite
morning|mañana|matin|Morgen|mattina|manhã
week|semana|semaine|Woche|settimana|semana
holiday|vacaciones|vacances|Urlaub|vacanza|férias
with|con|avec|mit|con|com
for|para|pour|für|per|para
to|a|à|zu|a|para
in|en|dans|in|in|em
on|en|sur|auf|su|em
at|en|à|bei|a|em
of|de|de|von|di|de
from|de|de|von|da|de
about|sobre|sur|über|su|sobre
up|arriba|en haut|hoch|su|cima
down|abajo|en bas|runter|giù|baixo
out|fuera|dehors|raus|fuori|fora
off|fuera|parti|weg|via|fora
home|casa|maison|Zuhause|casa|casa
house|casa|maison|Haus|casa|casa
room|habitación|chambre|Zimmer|stanza|quarto
kitchen|cocina|cuisine|Küche|cucina|cozinha
bed|cama|lit|Bett|letto|cama
door|puerta|porte|Tür|porta|porta
shop|tienda|magasin|Laden|negozio|loja
park|parque|parc|Park|parco|parque
town|ciudad|ville|Stadt|città|cidade
car|coche|voiture|Auto|macchina|carro
phone|teléfono|téléphone|Handy|telefono|telefone
coffee|café|café|Kaffee|caffè|café
tea|té|thé|Tee|tè|chá
cake|tarta|gâteau|Kuchen|torta|bolo
pizza|pizza|pizza|Pizza|pizza|pizza
food|comida|nourriture|Essen|cibo|comida
dinner|cena|dîner|Abendessen|cena|jantar
lunch|almuerzo|déjeuner|Mittagessen|pranzo|almoço
breakfast|desayuno|petit-déjeuner|Frühstück|colazione|café da manhã
water|agua|eau|Wasser|acqua|água
present|regalo|cadeau|Geschenk|regalo|presente
surprise|sorpresa|surprise|Überraschung|sorpresa|surpresa
money|dinero|argent|Geld|soldi|dinheiro
coins|monedas|pièces|Münzen|monete|moedas
keys|llaves|clés|Schlüssel|chiavi|chaves
animals|animales|animaux|Tiere|animali|animais
animal|animal|animal|Tier|animale|animal
cat|gato|chat|Katze|gatto|gato
cats|gatos|chats|Katzen|gatti|gatos
kitten|gatito|chaton|Kätzchen|gattino|gatinho
kittens|gatitos|chatons|Kätzchen|gattini|gatinhos
dog|perro|chien|Hund|cane|cachorro
dogs|perros|chiens|Hunde|cani|cachorros
puppy|cachorro|chiot|Welpe|cucciolo|filhote
bunny|conejito|lapin|Hase|coniglietto|coelhinho
bunnies|conejitos|lapins|Hasen|coniglietti|coelhinhos
fish|pez|poisson|Fisch|pesce|peixe
horse|caballo|cheval|Pferd|cavallo|cavalo
friend|amigo|ami|Freund|amico|amigo
friends|amigos|amis|Freunde|amici|amigos
boss|jefa|patronne|Chefin|capo|chefe
darling|cariño|chérie|Schatz|tesoro|querida
dear|querida|chère|Liebes|cara|querida
sweetie|cielo|mon cœur|Süße|tesoro|fofa
sweetheart|cielo|mon cœur|Schatz|tesoro|querida
babe|cariño|bébé|Schatz|tesoro|amor
mum|mamá|maman|Mama|mamma|mãe
dad|papá|papa|Papa|papà|pai
grandma|abuela|mamie|Oma|nonna|vovó
boyfriend|novio|copain|Freund|fidanzato|namorado
girlfriend|novia|copine|Freundin|fidanzata|namorada
baby|bebé|bébé|Baby|bambino|bebê
babies|bebés|bébés|Babys|bambini|bebês
name|nombre|nom|Name|nome|nome
adoption|adopción|adoption|Adoption|adozione|adoção
adopt|adoptar|adopter|adoptieren|adottare|adotar
centre|centro|centre|Zentrum|centro|centro
job|trabajo|travail|Job|lavoro|trabalho
one|uno|un|eins|uno|um
two|dos|deux|zwei|due|dois
three|tres|trois|drei|tre|três
first|primero|premier|erste|primo|primeiro
next|siguiente|prochain|nächste|prossimo|próximo
right|bien|bien|richtig|giusto|certo
okay|vale|d'accord|okay|va bene|tá bom
ok|vale|d'accord|okay|va bene|tá bom
fine|bien|bien|gut|bene|bem
well|bien|bien|gut|bene|bem
just|solo|juste|nur|solo|só
still|todavía|encore|noch|ancora|ainda
already|ya|déjà|schon|già|já
maybe|quizás|peut-être|vielleicht|forse|talvez
everyone's|todos están|tout le monde est|alle sind|tutti sono|todos estão
smells|huele|sent|riecht|profuma|cheira
amazing!|increíble!|incroyable !|unglaublich!|incredibile!|incrível!
fun|divertido|amusant|Spaß|divertente|divertido
world|mundo|monde|Welt|mondo|mundo
ever|jamás|jamais|je|mai|nunca
`;
const LANG_INDEX = { es: 1, fr: 2, de: 3, it: 4, pt: 5 };
let LANG_DICT = null;   // { code: { phrases: Map('a b' → t), maxLen } }
function langDict(code) {
    if (!LANG_DICT) LANG_DICT = {};
    if (LANG_DICT[code]) return LANG_DICT[code];
    const i = LANG_INDEX[code], map = new Map();
    let maxLen = 1;
    for (const row of LANG_TABLE.trim().split('\n')) {
        const cols = row.split('|');
        if (cols.length < 6) continue;
        const key = cols[0].toLowerCase().replace(/[!?.]/g, '');
        map.set(key, cols[i]);
        maxLen = Math.max(maxLen, key.split(' ').length);
    }
    return (LANG_DICT[code] = { map, maxLen });
}

// Translate one line (names, emojis and unknown words stay)
function tr(text) {
    if (lang === 'en' || !LANG_INDEX[lang] || typeof text !== 'string' || !text) return text;
    const D = langDict(lang);
    // words (letters incl. apostrophes) and everything else in between
    const parts = text.match(/[A-Za-z]+(?:'[A-Za-z]+)?|[^A-Za-z]+/g) || [text];
    const out = [];
    for (let i = 0; i < parts.length;) {
        if (!/^[A-Za-z]/.test(parts[i])) { out.push(parts[i]); i++; continue; }
        let done = false;
        // longest phrase starting here (words separated by single spaces)
        for (let n = D.maxLen; n >= 1 && !done; n--) {
            const words = [], seps = [];
            let j = i;
            for (let w = 0; w < n && j < parts.length; w++) {
                if (!/^[A-Za-z]/.test(parts[j])) break;
                words.push(parts[j]); j++;
                if (w < n - 1) { if (j < parts.length && parts[j] === ' ') { seps.push(' '); j++; } else break; }
            }
            if (words.length !== n) continue;
            const key = words.join(' ').toLowerCase(), t = D.map.get(key);
            if (t == null) continue;
            const cap = /^[A-Z]/.test(words[0]) && !(words[0] === 'I' && n === 1 && i > 0);
            out.push(cap ? t.charAt(0).toUpperCase() + t.slice(1) : t);
            i = j; done = true;
        }
        if (!done) { out.push(parts[i]); i++; }
    }
    return out.join('');
}

// Wrap everything that talks (after voice.js wrapped keeperSay/partnerSay)
// Everything on screen: every Phaser Text goes through tr() when its text is
// set (buttons, signs, menus, banners, speech bubbles, texts on the phone…).
// Typing boxes set `noTr` (names, codes, what you type stay as typed).
// `rawText` keeps the English, so switching language redoes everything.
const TR_CACHE = new Map();
function trCached(v) {
    const key = lang + '|' + v;
    let out = TR_CACHE.get(key);
    if (out === undefined) { out = tr(v); if (TR_CACHE.size > 4000) TR_CACHE.clear(); TR_CACHE.set(key, out); }
    return out;
}
(function hookText() {
    const T = Phaser.GameObjects.Text.prototype, set = T.setText;
    T.setText = function (value) {
        if (Array.isArray(value)) value = value.join('\n');
        if (typeof value === 'number') value = String(value);
        if (typeof value === 'string') {
            this.rawText = value;
            if (lang !== 'en' && !this.noTr && /[A-Za-z]/.test(value)) value = trCached(value);
        }
        return set.call(this, value);
    };
})();
function retranslateAll() {
    const sc = typeof game !== 'undefined' && game.scene && game.scene.scenes[0];
    if (!sc || !sc.children) return;
    const walk = list => { for (const o of list) {
        if (o.type === 'Text' && typeof o.rawText === 'string') o.setText(o.rawText);
        else if (o.list) walk(o.list);
    } };
    walk(sc.children.list);
}
// Stella's lines also go to friends online (online.js)
(function wrapTalk() {
    const ks = keeperSay;
    keeperSay = function (text, ...r) { if (typeof online !== 'undefined') onlineSaid(text); return ks.call(this, text, ...r); };
})();
