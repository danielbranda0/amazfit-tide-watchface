# Mostrador de marés para Amazfit T-Rex 3 Pro

[English](README.md) · **Português**

Mostrador para Zepp OS que traz as marés de **Salvador, Bahia**, de relance: próxima maré alta e baixa, coeficiente, tendência para amanhã e visibilidade estimada para mergulho, além de clima, passos, calorias e bateria. A tábua fica gravada no relógio, então as marés funcionam **sem internet**.

![Maré enchendo em azul e vazando em laranja](docs/images/rising-falling.png)

> As imagens desta página foram geradas a partir do código e das imagens reais. Clima, passos, calorias e bateria são valores de exemplo.

**Conteúdo:** [O que mostra](#o-que-mostra) · [Como ler a maré](#como-ler-a-maré) · [Coeficiente](#o-que-é-o-coeficiente-de-maré) · [Fontes](#de-onde-vêm-os-dados) · [Instalar](#instalar-no-relógio) · [Adaptar](#faça-a-sua-versão-outra-cidade-idioma-ou-fundo) · [Visuais alternativos](#visuais-alternativos-série-âmbar) · [Como funciona](#como-funciona) · [Problemas](#problemas-comuns)

## O que mostra

![Guia numerado de cada parte do mostrador](docs/images/anatomy.png)

| Nº | Item | Detalhes |
|---|---|---|
| 1 | Data | Dia da semana, dia e mês |
| 2 | Nível e direção da maré | 17 setas na borda esquerda. Em cima = cheia, embaixo = baixa |
| 3 | Clima | Ícone, temperatura atual, mínima / máxima, sincronizados pelo app Zepp |
| 4, 9 | Próxima alta e próxima baixa | Horário e altura. A que vem primeiro fica colorida |
| 5 | Coeficientes de maré | Os dois valores do dia |
| 6, 12 | Passos e calorias | Lidos direto do relógio |
| 7 | Hora | |
| 8 | Bateria | Verde, amarela até 50% e vermelha até 20% |
| 10 | Visibilidade estimada | Baseada só no coeficiente, veja [abaixo](#o-que-é-o-coeficiente-de-maré) |
| 11 | Tendência | Vermelha para cima = o coeficiente sobe amanhã, verde para baixo = baixa, traço = igual |

## Como ler a maré

- **Setas azuis para cima:** maré enchendo.
- **Setas laranja para baixo:** maré vazando.
- **Seta branca:** onde a maré está agora, entre a última e a próxima.

![Quatro momentos da maré, do início da enchente ao fim da vazante](docs/images/tide-cycle.png)

Na tela sempre ligada, o fundo fica preto e as setas somem, para economizar bateria. O rótulo colorido ALTA ou BAIXA continua indicando a direção.

![Tela ativa e tela em descanso](docs/images/active-aod.png)

## O que é o coeficiente de maré?

Um número de cerca de **20 a 120** que indica o tamanho da maré no dia. Foi criado na França, com o porto de Brest como referência.

- **Coeficiente alto** (sizígia, perto das luas nova e cheia): a água sobe e desce muito, com correntes mais fortes.
- **Coeficiente baixo** (quadratura, perto dos quartos de lua): pouca variação e água mais calma.

Em Salvador, muita gente que mergulha ou faz pesca sub prefere coeficiente baixo, porque a água se move menos e tende a levantar menos sedimento. O mostrador resume isso em uma faixa, usando o maior coeficiente do dia:

| Coeficiente | Visibilidade estimada |
|---|---|
| até 45 | Excelente |
| 46–60 | Muito boa |
| 61–75 | Boa |
| 76–90 | Regular |
| acima de 90 | Ruim |

É uma regra prática. Vento, ondulação e chuva podem pesar bem mais.

## De onde vêm os dados

| Dado | Fonte | Período |
|---|---|---|
| Horários e alturas das marés | **Marinha do Brasil**, Centro de Hidrografia da Marinha (CHM), tábua da estação 31, *Porto de Salvador – Capitania dos Portos da Bahia* (12°58,4′ S, 38°31′ O) | dez/2026 a dez/2027 |
| Coeficientes de maré | Tabela 2026–2027 fornecida pelo autor. A tábua da Marinha não traz coeficiente | dez/2026 a dez/2027 |
| Clima, passos, calorias, bateria | O próprio relógio | Ao vivo |

A tábua oficial de 2027 está no [site do CHM](https://www.marinha.mil.br/chm/tabuas-de-mare-2027). As **1.410** marés de 2027 deste repositório foram comparadas uma a uma com o PDF oficial, sem nenhuma diferença. Os dias de dezembro de 2026 vêm da edição de 2026.

Os horários são locais (UTC−3) e as alturas estão em metros, como publicado.

> [!WARNING]
> **Não use para navegação.** Consulte sempre a tábua oficial e as condições do mar antes de mergulhar, navegar ou nadar. Este projeto não tem vínculo com a Marinha do Brasil, a Zepp Health ou a Amazfit.

## Instalar no relógio

Você precisa de um **Amazfit T-Rex 3 Pro (48 mm)**, do app Zepp no celular, de um computador e do [Node.js 22 ou mais novo](https://nodejs.org).

1. **Baixe** este repositório: botão verde **Code** > **Download ZIP**, e extraia.
2. **Ative o modo desenvolvedor** no app Zepp: Perfil > Configurações > Sobre, 7 toques no ícone da Zepp.
3. **Gere o QR code.** No Windows, abra `install.bat`. Em qualquer sistema, rode dentro da pasta:

   ```bash
   npx @zeppos/zeus-cli login
   npx @zeppos/zeus-cli preview
   ```

   Entre com a **mesma conta** do app Zepp.
4. **Escaneie:** app Zepp > Perfil > seu relógio > Modo desenvolvedor (no fim da página) > Escanear. A câmera comum do celular não funciona.

O QR code vale por 7 dias. Repita o passo 3 quando precisar de outro.

## Faça a sua versão: outra cidade, idioma ou fundo

Não é preciso saber programar. Escolha o que quer mudar e depois repita os passos 3 e 4 acima.

| Quero mudar | Edite | Depois rode |
|---|---|---|
| Cidade e marés | `data/tides.csv` e `data/config.json` | `node tools/build-data.mjs` |
| Coeficientes | `data/coefficients.csv` (opcional) | `node tools/build-data.mjs` |
| Rótulos para inglês | copie `i18n/en/images` | nada |
| Imagem de fundo | qualquer foto | `python tools/set-background.py foto.jpg` |
| Nome no relógio | `appName` e `name` no `app.json` | nada |
| Modelo do relógio | `platforms` no `app.json` | nada |
| Faixas de visibilidade | `limites` em `utils/tide.js` | nada |

O `install.bat` já roda o `build-data.mjs` por você.

### 1. Use as marés da sua cidade

Pegue a tábua do seu porto na fonte oficial (no Brasil, o [CHM](https://www.marinha.mil.br/chm/tabuas-de-mare-2027)) e preencha `data/tides.csv`. Uma linha por maré, altas **e** baixas, em ordem, com ponto no lugar da vírgula:

```csv
date,time,height_m
2027-01-01,04:42,0.85
2027-01-01,11:04,1.78
2027-01-01,17:12,0.88
2027-01-01,23:42,1.85
```

Informe o local e o fuso em `data/config.json`:

```json
{
  "place": "Porto de Salvador, Bahia, Brazil",
  "source": "Marinha do Brasil (CHM), station 31",
  "utcOffsetHours": -3
}
```

Agora rode:

```bash
node tools/build-data.mjs
```

Ele confere o arquivo e avisa se faltar uma maré, se algo estiver fora de ordem ou mal digitado.

**Não tem tabela de coeficientes?** Apague `data/coefficients.csv`. O script estima o coeficiente pela amplitude da maré do seu porto. Em Salvador, essa estimativa fica em média a cerca de 3 pontos da tabela, e no máximo a 8.

**Limites:** use horário local com fuso fixo, porque o horário de verão não é tratado. O mostrador espera altas e baixas alternadas, então lugares com uma só maré por dia podem não ficar certos.

### 2. Rótulos em inglês

![Versões em português e em inglês lado a lado](docs/images/languages.png)

Copie tudo de `i18n/en/images/` para `assets/trex3pro48/images/`, substituindo os arquivos.

### 3. Use o seu próprio fundo

```bash
pip install pillow
python tools/set-background.py foto.jpg --brightness 0.5
```

A foto é recortada em quadrado e escurecida, para os números continuarem legíveis. Diminua `--brightness` para ter mais contraste. Use só imagens que você tem direito de usar.

### 4. Use um ID próprio

Troque o `appId` no `app.json` por outro número, para a sua versão não substituir esta no relógio. Para publicar na loja, use o ID fornecido pelo [console da Zepp](https://console.zepp.com).

### 5. Teste em outro relógio

O layout é feito para telas **redondas de 480 × 480**. Para testar outro modelo com essa tela, troque os números de `platforms`, no `app.json`:

| Relógio | `deviceSource` | Situação |
|---|---|---|
| T-Rex 3 Pro 48 mm | 10551552, 10551553, 10551555 | Roda no relógio do autor |
| T-Rex 3 | 8716544, 8716545, 8716547 | Não testado |
| Balance 2 | 9568512, 9568513, 9568515 | Não testado |

Os números vêm da [lista oficial de relógios](https://docs.zepp.com/docs/reference/related-resources/device-list/). O T-Rex 3 Pro de 44 mm tem tela de 466 × 466 e precisaria de imagens redimensionadas.

### 6. Mude formas e cores

O `tools/build_assets.py` redesenha todas as imagens. Edite as cores no começo do arquivo e rode:

```bash
pip install pillow numpy scipy fonttools pycairo
python tools/build_assets.py
```

## Visuais alternativos: série âmbar

Há mais três mostradores em [`alternatives/`](alternatives/). Usam a mesma tábua de marés e acrescentam uma **faixa com 7 coeficientes** (hoje e os seis dias seguintes), a **última maré, a próxima e as seguintes** com horário e altura, a **altura estimada agora** e o **nascer e pôr do sol**. Cada pasta é um projeto Zepp OS completo, com o seu `install.bat`.

| Pasta | Visual | Como mostra enchendo / vazando |
|---|---|---|
| [`alternatives/amber`](alternatives/amber) | Todo âmbar | A barra é uma rampa: sobe para a direita quando a maré enche e desce quando vaza |
| [`alternatives/amber-colors`](alternatives/amber-colors) | Âmbar com cores | A mesma rampa, azul enchendo e laranja vazando |
| [`alternatives/amber-curve`](alternatives/amber-curve) | Âmbar com curva | Curva de 25 horas que começa na última maré, com um marcador do agora |

**Âmbar** (enchendo, vazando, tela em descanso):

![Mostrador âmbar](docs/images/alt-amber.png)

**Âmbar com cores:**

![Mostrador âmbar com cores](docs/images/alt-amber-colors.png)

**Âmbar com curva:**

![Mostrador âmbar com curva](docs/images/alt-amber-curve.png)

Para instalar, abra a pasta e execute o `install.bat`; depois escaneie o QR code como na seção de instalação. Vale saber:

- As imagens e o `utils/layout.js` desses três mostradores já vêm prontos; as ferramentas em `tools/` só refazem o mostrador principal. A tábua em `utils/data.js` tem o mesmo formato do principal, então dá para copiar a sua por cima.
- O mostrador com curva desenha cerca de 190 imagens na tela, contra cerca de 75 dos outros dois; é o mais pesado dos três.
- A altura "agora" é uma interpolação por cosseno entre duas marés, ou seja, uma estimativa. Não use para navegação.

## Como funciona

```text
app.json               Nome, ID, permissões e relógios compatíveis
watchface/index.js     A tela: cria e atualiza cada elemento
utils/tide.js          Encontra a maré anterior e a próxima, o nível e a tendência
utils/data.js          Dados gerados, não edite à mão
data/                  Tabelas de maré e coeficiente que você pode editar
assets/                Imagens usadas no relógio
i18n/en/images/        Rótulos em inglês
tools/                 Scripts de dados, fundo e imagens
```

- A cada minuto, e sempre que a tela volta, o mostrador localiza a última e a próxima maré. O nível entre elas segue uma curva de cosseno, uma aproximação comum para a altura entre a alta e a baixa.
- Passos, calorias, bateria e clima usam componentes nativos do Zepp OS, ligados aos dados do sistema.
- Cada parte da tela é montada separadamente. Se uma falhar, o resto continua, e um texto curto mostra o motivo.
- Quando a tábua acabar, em 31/12/2027, a área das marés deixa de mostrar dados válidos. Acrescente o ano novo em `data/tides.csv` e instale de novo.

## Problemas comuns

| Problema | O que tentar |
|---|---|
| O modo desenvolvedor não aparece | Feche o app Zepp por completo e abra de novo |
| A versão antiga continua no relógio | Apague o mostrador no app Zepp e escaneie de novo |
| Clima vazio ou errado | Abra o app Zepp com a localização ligada e deixe sincronizar |
| As marés mostram 0 | A data está fora do período de `data/tides.csv` |
| Texto vermelho no pé da tela | Abra uma issue com uma foto dele |

## Licença

Código e imagens: [MIT](LICENSE). Tábua de maré, tabela de coeficientes e fonte têm termos próprios, veja o [NOTICE](NOTICE.md). Antes de usar comercialmente as tábuas da Marinha do Brasil, peça autorização.

Feito em Salvador por [Daniel Brandão](https://github.com/danielbranda0).
