'use strict';

// Classificador de genero por nome/handle, alinhado ao do insta-people.js do
// lovetrack-backend: dicionarios amplos (EN/ES/PT) + regras de prefixo e
// terminacao. Usado para escolher os perfis do genero OPOSTO ao alvo nos
// "suspeitos" dos funis de Instagram.

const FEMALE_PALAVRAS = (
  'aaliyah abbie abigail addie addison adriana agata agatha alaia alana alanna alba alejandra alessandra alice aline allana allison amanda amelia amora ana anabeatriz anaclara anajulia analu analuiza andrea anna aparecida aria ariana aubrey audrey aurora ava barbara beatriz bella bianca brenda brianna brittany brooklyn bruna bruninha camila camyla carla carmen carol carolaine carolina caroline carolzinha cassandra catarina cecilia celia charlotte chloe cibele cintia claire clara claudia cleide courtney creuza cristal cristiane cristina dandara daniela darlene dayana dayane debora denise destiny divina duda dudinha dulce edna eduarda elaine eleanor elena eliane elis elisa elisabete elisama elisangela elizabeth ella elza emanuela emanuelly emily emma erica ester esther eunice evelyn fabiana fernanda flavia franciele francieli gabriela gabriella gabrielle gardenia gemma geni geovana gessica giovana gisela gisele giselle gizele grace graziela greice guadalupe gwen gyselle hadassa hailey hannah harper heidi helena hellen helo heloisa ilza ingrid iracema irene isabel isabela isabella isabelly isadora ivani ivone jaciara jade jandira jaqueline jasmine jenifer jenna jennifer jessica jessika jimena joana joelma jordyn joyce julia juliana kamila kamilly karina kassyane katia kayla kaylany kelly kendra ketlin ketlyn kiara kinsley kylie lais laisa lara larah larissa laryssa laura lavinia layla leah leidiane leticia lidia lillian lily lindalva livia liviaa liz lohana lorena lorraine lorrane lorrany lourdes luana lucia luciana lucimar lucy luiza luna luzia mackenzie madison maiara maisa maite maju mallory manuela marcela marcele marcelle marcia margarida mari maria mariana marianne marina marinalva marisa marlene marley marta martina maya mayara mayla mckenna melissa mia micaela michele michelle mila milena miley mirela mirella molly monica nair naomi natalia natalie nathalia nathaly nayara neide neusa nicole nicoli nicolly nilza noa nova nuria odete olivia orlanda paige paisley patricia paula penelope pietra piper poliana polly polyana priscila rafaela raiane raquel rayane rayssa rebeca regina renata rhayssa rihanna riley rita roberta rosa rosana rosangela rosie rosilene rosimar rute sabrina sabrine sabrinna samara sammy sandra sara sarah sarinha savannah scarlett sebastiana selena sheila sienna simone skylar sofia solange sonia sophia sophya stefany stella stephanie suelen sueli suellen summer suzana suzane taina tais tatiane terezinha thabata thaina thainara thais thayna tiffany valentina valentinna valeria valesca vanessa vania vega victoria vilma vilmaria vitoria vitorinha vivian viviane vivienne wanda willow ximena yanca yanka yara yasmin ysabella zelia zenaide zilda zoe '
  // extras que o catalogo ja cobria (mantidos para nao regredir cobertura)
  + 'alexandra alicia andreia andressa angela angelica antonella ariane ashley bia carina cassia catia daiane daniele deborah diana donna eva fatima gabi iris isabelle jacqueline karen karla kimberly leila lilian linda lisa maira margaret mary miriam nadia nancy nina paloma pamela pilar raissa samantha silvia susan talita tania tatiana teresa vera veronica '
).trim();

const MALE_PALAVRAS = (
  'aaron abel adam adriano akira alan alberto alejandro alex alexandre allan anderson andre andrew anthony antonio arthur artur benicio benjamin benny bento bernardo blake brandon breno brett brian bruno caio carlos cauan caue cayo cesar charles chris christiano christopher cipriano claudio cody cole colin cooper cristian cristiano custodio dalton damiano daniel danuzio dario dauri davi david davy dean delci denis dennis diego dillon dirceu donald douglas dustin dylan edison edmilson edson eduardo edvaldo edward elias elton emanuel emerson emiliano enzo eric erick erik ethan euclides evandro evaristo everton ewerton ezequiel fabiano fabio fabricio feliciano felipe fernando floriano francisco gabriel gael gary genesio gentil george geraldo gilberto gilmar gilson graciano grant gui guilherme gustavo guto haroldo heitor helio henrique hernane hildo hugo hunter iago ian igor ildo ismael israel itamar ivan ivanildo jacob jader jaderson jadir jadson jair jake james jared jason javier jax jayden jeff jefferson jesse jhon jhonatan joao joaquim joel joelson john jonas jonatan jonathan jonathas jorge jose joseph josh joshua josias josue juan jucelino juliano justin kai kaike kaio kaique kaua kauan kevin kleber kyle laercio larry leandro leonardo liam lindomar logan lorenzo lourival luan luca lucas luciano luis luiz magno magnun maicon manoel manuel marcelo marcio marcius marcos mariano mark marlon mason mateus matheus matias matthew mauricio maxwell maykon micael michael miguel misael murilo natan natanael nathan nelson nicholas nicolas nivaldo noa nolan octavio odair oseias osmar osvaldo otavio owen ozeias pablo parker paul paulo pedro pietro preston quintino rafael raimundo ramon raul ravi reed reginaldo reid reinaldo renan reni rian ricardo richard robert roberto robson rodolfo rodrigo rogerio ronald ronaldinho ronaldo rosivaldo rubens ryan samuel sandro saulo sebastiano sebastiao sergio seth severiano shane shawn sidnei sidney silas stephen steven tales tanner tarcisio thales theo thiago thomas tiago tim tomas travis trevor tyler ubirajara uriel vagner valdemar valdir valentim valmir vanderson vicente victor vinicius vitor vitorino wagner wallace wanderley wanderson washington welington welker well wellington wellinton wender weslei wesley william wilson wladimir wyatt xavier yago yuri yuta zachary zane ze zeca '
  // extras que o catalogo ja cobria (mantidos para nao regredir cobertura)
  + 'adrian alessandro andres augusto betinho beto caique cassio caua celso cleber danilo denilson diogo edgar edu eloy elvis emilio enrique flavio gil giovani glauber gonzalo humberto italo jadison jailson jean julio junior marcel marco marcus mario martin mateo mauro michel mike moises neto nick noah oscar patrick phil philip philipe renato santiago sebastian silvio wendel yan '
).trim();

const NOMES_FEMININOS = new Set(FEMALE_PALAVRAS.split(/\s+/).filter(Boolean));
const NOMES_MASCULINOS = new Set(MALE_PALAVRAS.split(/\s+/).filter(Boolean));

// Listas ordenadas do maior p/ menor (prefixo mais especifico primeiro).
const FEMININOS_ORDENADOS = [...NOMES_FEMININOS].filter((n) => n.length >= 4).sort((a, b) => b.length - a.length);
const MASCULINOS_ORDENADOS = [...NOMES_MASCULINOS].filter((n) => n.length >= 4).sort((a, b) => b.length - a.length);

function primeiroToken(texto) {
  return String(texto || '')
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .split(/[\s._\-|/]+/)[0]
    .replace(/[^a-z]/g, '');
}

// Handle concatenado: maior prefixo conhecido nas DUAS listas (jaderpinheiro
// casa "jader"(M,5) e nao "jade"(F,4) -> homem, como no original).
function classificarPorPrefixo(token) {
  if (!token || token.length < 5) return '';
  let melhorLen = 0;
  let melhor = '';
  for (let i = 0; i < FEMININOS_ORDENADOS.length; i += 1) {
    const n = FEMININOS_ORDENADOS[i];
    if (n.length <= melhorLen) break;
    if (token.indexOf(n) === 0) { melhorLen = n.length; melhor = 'female'; }
  }
  for (let j = 0; j < MASCULINOS_ORDENADOS.length; j += 1) {
    const n = MASCULINOS_ORDENADOS[j];
    if (n.length <= melhorLen) break;
    if (token.indexOf(n) === 0) { melhorLen = n.length; melhor = 'male'; }
  }
  return melhor;
}

function classificarToken(token) {
  if (!token || token.length < 3) return '';
  const exF = NOMES_FEMININOS.has(token);
  const exM = NOMES_MASCULINOS.has(token);
  if (exF && !exM) return 'female';
  if (exM && !exF) return 'male';
  if (exF && exM) return '';
  // Nome masculino + 'a' = feminino (Allana <- Allan, Daniela <- Daniel,
  // Micaela <- Micael). Evita o prefixo "allan" marcar "allana" como homem.
  if (token.length >= 5 && token.endsWith('a') && NOMES_MASCULINOS.has(token.slice(0, -1))) return 'female';
  return '';
}

// generoDoNome(nome, username) -> 'male' | 'female' | ''
// Ordem igual ao original: primeiro nome de exibicao, depois handle.
function generoDoNome(nome, username) {
  const candidatos = [primeiroToken(nome), primeiroToken(username)].filter((t) => t.length >= 2);
  for (let i = 0; i < candidatos.length; i += 1) {
    const token = candidatos[i];
    const exato = classificarToken(token);
    if (exato) return exato;
    const porPrefixo = classificarPorPrefixo(token);
    if (porPrefixo) {
      // Nomes masculinos que COMECAM com nome feminino mas terminam em 'o'
      // (luciano <- lucia, juliano <- julia, mariano <- maria) sao masculinos.
      if (porPrefixo === 'female' && token.endsWith('o')) return 'male';
      return porPrefixo;
    }
  }
  // Fallback fraco: terminacao em 'a' (feminino) ou 'o' (masculino).
  const principal = candidatos[0] || '';
  if (principal.length >= 3) {
    if (principal.length <= 12 && principal.endsWith('a') && !principal.endsWith('ia')) return 'female';
    if (principal.length <= 12 && (principal.endsWith('o') || principal.endsWith('os'))) return 'male';
  }
  return '';
}

// Sinal forte: diccionario ou prefixo (sem o fallback de terminacao).
function generoForte(nome, username) {
  const candidatos = [primeiroToken(nome), primeiroToken(username)].filter((t) => t.length >= 2);
  for (let i = 0; i < candidatos.length; i += 1) {
    const token = candidatos[i];
    const exato = classificarToken(token);
    if (exato) return exato;
    const porPrefixo = classificarPorPrefixo(token);
    if (porPrefixo) {
      if (porPrefixo === 'female' && token.endsWith('o')) return 'male';
      return porPrefixo;
    }
  }
  return '';
}

// ---- Detector de MARCA / NAO-PESSOA (portado do insta-people.js) ----
// Contas de marca/empresa/pagina nao entram como "suspeitos" (quebram o
// gatilho). Conservador: so exclui com sinal claro.
const MARCA_RE = new RegExp(
  '[™®©]|\\b(oficial|official|store|shop|loja|news|journal|midia|media|press|'
  + 'agency|agencia|studio|estudio|academy|academia|invest|investem|investimentos|'
  + 'trader|traders|team|brand|marca|ltda|eireli|mei|group|grupo|podcast|'
  + 'games?|gaming|tech|oficialll|canal|channel|tv|fc|club|clube|records|'
  + 'produtora|editora|consultoria|solutions|labs?|company|co|inc|corp)\\b'
  + '|\\.(ai|io|app|com|net|org|store|shop|br|online|site|digital|co|me|us|uk|es|mx)\\b'
  + '|\\b(g[eê]meos|irm[ãa]os|irm[ãa]s)\\b', 'i');
const MARCA_SUB_RE = /club|clube|carros|autos|motos|motors|im[oó]ve|imobili|ve[íi]cul|petshop|barbear|tattoo|burger|lanch|atacad|distribuidora|underground|paralelo|resultados|tech\b|\bpics\b|surfboard|mec[âa]nic|programa|funilaria|lavajato|lava\s?jato|transportes?|log[íi]stic/i;
const PAGINA_PREFIXO_RE = /^(explicando|aprendendo|ensinando|dicas|mundo|universo|receitas|noticia|tudosobre|frases|humor|memes|curiosidade|pagina|canal|use(?=[a-z]{3,})|loja|shop|store)/i;
const MARCA_ORG_RE = /\b(governo|prefeitura|c[âa]mara|secretaria|instituto|conselho|federal|funda[çc][ãa]o|associa[çc][ãa]o|sindicato|igreja|par[óo]quia|minist[ée]rio|asilo|abrigo|ong|terra[çc]o|restaurante|lanchonete|hamburgueria|pizzaria|hotel|pousada|hospital|cl[íi]nica|consult[óo]rio|escola|col[ée]gio|faculdade|universidade|prefeito|vereador|deputad[oa]|senador|sebrae|senai|sesc|sesi|supermercado|mercado|farm[áa]cia|banda|skincare|barbershop|version|psic[óo]log[oa]?|terapeuta|coach|coaching|nutri|nutricionista|advogad[oa]|dentista|personal|mentor|consultor[ia]?|relacionament[o]?|narcisist[ao]?|gazeta|revista|portal|projeto|oficina|surf|boards?|pranchas?|festival|eventos?|festas|coletivo|movimento|espa[çc]o|centro|ponto|rede|p[áa]gina|casa|arena|galeria|cafeteria|padaria|confeitaria|a[çc]ougue|boutique|outlet|veterin[áa]ri[oa]|turismo|viagens|decor|arquitetura|engenharia|constru[çc][ãa]o|reformas?|psicologia|educa[çc][ãa]o|facebook|ads|conting[êe]ncia|marketing|tr[áa]fego)\b/i;

function semAcento(texto) {
  return String(texto || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

function pareceMarca(perfil) {
  if (!perfil) return false;
  const nome = String(perfil.full_name || '').trim();
  const usuario = String(perfil.username || '');
  const nomeN = semAcento(nome);
  const userN = semAcento(usuario);
  const primeiro = (nomeN.replace(/[^0-9a-z\s]/g, ' ').trim().split(/\s+/)[0]) || '';
  const primeiroEhNome = !!primeiro && !!generoForte(primeiro, '');
  if (MARCA_RE.test(nome) || MARCA_RE.test(nomeN) || MARCA_RE.test(usuario)) return true;
  if (MARCA_SUB_RE.test(nome) || MARCA_SUB_RE.test(nomeN) || MARCA_SUB_RE.test(userN)) return true;
  if (MARCA_ORG_RE.test(nome) || MARCA_ORG_RE.test(nomeN)) return true;
  if (/\s[-|\u2013\u2014]\s/.test(nome) && !primeiroEhNome) return true;
  if (/^[a-z0-9._]{14,}$/.test(nome)) return true;
  if (PAGINA_PREFIXO_RE.test(usuario)) return true;
  if (/\([A-Z]{2,6}[-0-9]*\)/.test(nome)) return true;
  if (!primeiroEhNome) {
    const tokens = nomeN.replace(/[^0-9a-z\s]/g, ' ').trim().split(/\s+/);
    for (let i = 1; i < tokens.length; i += 1) {
      if (/^(de|do|da|dos|das|of|the|for)$/.test(tokens[i])) return true;
    }
  }
  if (/\b\w{3,}\s+(e|&|and|y)\s+\w{3,}/i.test(nome)) return true;
  return false;
}

// Escrita do nome (para casar a regiao das sugestoes com a do alvo).
function escritaDe(texto) {
  const s = String(texto || '');
  if (/[\u3040-\u30ff\u3400-\u9fff]/.test(s)) return 'cjk';
  if (/[\uac00-\ud7af]/.test(s)) return 'hangul';
  if (/[\u0600-\u06ff]/.test(s)) return 'arabic';
  if (/[\u0400-\u04ff]/.test(s)) return 'cyrillic';
  if (/[\u0e00-\u0e7f]/.test(s)) return 'thai';
  if (/[\u0900-\u097f]/.test(s)) return 'devanagari';
  if (/[a-zA-Z]/.test(s)) return 'latin';
  return 'other';
}

// Tokens em latim tipicos de OUTRA regiao (persa/arabe/turco/indiano/vietna/
// pinyin/coreano). So tokens exatos e caracteristicos, como no original.
const ESTRANGEIROS = new Set((
  'pourya soha hojeri sahami reza hossein hosein hossin hussein mehdi mahdi hamid hamed amir arash kian kourosh nima parsa sina shahin farhad fatemeh fateme zahra maryam narges niloufar niloofar ahmadi rezaei hosseini moradi karimi rahimi jafari ebrahimi mousavi hashemi ghasemi mohammadi akbari sadeghi '
  + 'mohammad mohammed muhammad mohamed mohamad ahmad ahmed ali mustapha mustafa mostafa moustafa abdel abdul abdellah abdallah abdullah abdo abdou yassine yacine hamza bilal ayoub oussama osama othmane othman anas ilyas ilias soufiane sofiane brahim ibrahim ismail tarek tariq nabil hakim khalid khaled mahmoud mahmood mohsen amine youssef yousef yusuf walid oualid rachid zineb khadija imane ikram hajar wissal chaima hanane souad naima siham hocine mamadou ousmane moussa aminata fatou ibrahima abdoulaye seydou modou lamine cheikh '
  + 'yilmaz kaya demir celik sahin yildiz ozturk aydin arslan dogan mehmet ahmet emre burak kerem gokhan serkan hakan murat tolga umut ayse elif zeynep merve busra fatma '
  + 'singh kaur sharma patel kumar gupta verma reddy iyer khan malik sheikh shaikh siddiqui ansari qureshi chaudhary chaudhry chowdhury hossain hussain rahman islam uddin pratap sangram onkar deshmukh bhagwat patil pawar shinde jadhav kulkarni deshpande joshi chavan sawant kadam jagtap gaikwad mishra tiwari yadav pandey chauhan rajput thakur mehta jain agarwal agrawal bansal goyal mittal saxena srivastava dubey shukla bhatt menon pillai krishnan raman suresh ramesh mahesh ganesh rajesh mukesh dinesh naresh rakesh umesh yogesh prakash akash aakash vikas vijay ajay sanjay rahul rohit amit sumit ankit mohit nikhil sachin deepak manoj anil sunil arjun aditya abhishek aman ankur arun ashish gaurav karan kunal manish mayank neeraj nitin pankaj pawan piyush pradeep prashant rajat rajeev rajiv ritesh sandeep saurabh shubham shivam siddharth tarun varun vikram vinay vishal vivek raj shah priya pooja neha sneha anjali kavita sunita shreya swati divya nisha ritu meena rekha geeta seema aarti komal payal pallavi poonam preeti shweta kajal sonam riya tanvi bhavna manisha deepika bhaiyya bhai '
  + 'nguyen tran pham hoang bui zhang zhao zhou zhu huang wang liu chen yang guo xu hyun seo yeon eun hye jin soo'
).split(/\s+/).filter(Boolean));

const ESTRANGEIRO_SUFIXO_RE = /(?:[tdmnkv]rao|mukh|wat|patil|kumar|singh|naidu|[a-z]{4,}wala|bhai|deep|preet|jeet|jit|nath|prasad|jee|[a-z]{4,}wal|[a-z]{4,}kar|swamy|swami|raju|murthy|murti|gowda|shetty|hegde|bhatt?|shastri|ullah|uddin|zaman|begum|zadeh|pour|nejad|nezhad|oglu)$/;

function pareceEstrangeiro(perfil) {
  const nome = semAcento(perfil && perfil.full_name);
  const usuario = semAcento(perfil && perfil.username).replace(/[._0-9]+/g, ' ');
  if (/krishna|lakshm|venkat|mohamm|muhamm|abdul|abdel/.test(nome)) return true;
  const tokens = nome.replace(/[^a-z\s]/g, ' ').trim().split(/\s+/)
    .concat(usuario.replace(/[^a-z\s]/g, ' ').trim().split(/\s+/));
  return tokens.some((t) => (t && ESTRANGEIROS.has(t)) || (t.length >= 5 && ESTRANGEIRO_SUFIXO_RE.test(t)));
}

// Compatibilidade de escrita/regiao com o alvo. Sem nome do alvo, aceita tudo.
function escritaCompativel(perfil, nomeAlvo) {
  if (!nomeAlvo) return true;
  const alvo = escritaDe(nomeAlvo);
  const sc = escritaDe((perfil && perfil.full_name) || '');
  if (!(sc === 'latin' || sc === alvo)) return false;
  if (alvo === 'latin' && sc === 'latin' && pareceEstrangeiro(perfil)) return false;
  return true;
}

module.exports = {
  generoDoNome,
  generoForte,
  pareceMarca,
  escritaDe,
  escritaCompativel,
};
