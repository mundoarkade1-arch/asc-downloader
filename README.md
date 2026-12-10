# ASC Downloader

Baixador de músicas com interface web, CLI e app desktop (Electron), para uso pessoal.

O ASC Downloader é baseado no projeto open source **deemix** (veja [Créditos](#créditos)) e é distribuído sob a **GNU GPL v3**.

## Pacotes do repositório

- **deezer-sdk**: wrapper da [API do Deezer](https://developers.deezer.com/api)
- **deemix**: biblioteca principal de download (nome interno mantido do projeto original)
- **webui**: interface web ([Vue.js](https://vuejs.org/) + [Express](https://expressjs.com/))
- **cli**: comando de terminal
- **gui**: app desktop empacotado com [Electron](https://www.electronjs.org/)

## Como usar

### Docker

```bash
docker build -t asc-downloader .

docker run -d --name ASC-Downloader \
  -v /caminho/para/musicas:/downloads \
  -v /caminho/para/config:/config \
  -p 6595:6595 \
  asc-downloader
```

Depois abra `http://localhost:6595`.

| Parâmetro                               | Descrição                                      | Padrão       |
| --------------------------------------- | ---------------------------------------------- | ------------ |
| `-v /caminho/para/musicas:/downloads`   | Pasta das músicas                              |              |
| `-v /caminho/para/config:/config`       | Pasta de configuração                          |              |
| `-p 6595:6595`                          | Porta                                          |              |
| `-e DEEMIX_SERVER_PORT=6595`            | Porta do servidor                              | `6595`       |
| `-e DEEMIX_DATA_DIR=/config`            | Pasta de configuração                          | `/config`    |
| `-e DEEMIX_MUSIC_DIR=/downloads`        | Pasta das músicas                              | `/downloads` |
| `-e DEEMIX_HOST=0.0.0.0`                | Endereço em que o servidor escuta              | `0.0.0.0`    |
| `-e DEEMIX_SINGLE_USER=true`            | Modo de usuário único                          | `true`       |
| `-e PUID=1000` / `-e PGID=1000`         | Dono dos arquivos baixados                     | `1000`       |
| `-e UMASK_SET=022`                      | umask                                          | `022`        |

> As variáveis `DEEMIX_*` mantêm o prefixo do projeto original por enquanto.

### CLI dentro do container

```bash
docker exec ASC-Downloader deemix https://www.deezer.com/track/3135556
docker exec ASC-Downloader deemix -b flac -p /downloads/singles https://www.deezer.com/track/3135556
```

É preciso estar logado antes. Entrar pela interface web já basta: o CLI usa as mesmas credenciais.

### Desenvolvimento local

Requisitos: Node.js 24.x e pnpm (`corepack enable`).

```bash
pnpm i
pnpm dev        # servidor de desenvolvimento na porta 6595
pnpm build
pnpm test
```

Para gerar o app desktop: `pnpm make`.

## Créditos

O ASC Downloader é um derivado do **deemix**:

- projeto original criado por [RemixDev](https://gitlab.com/RemixDev);
- repositório revivido e mantido por Bambanah (<https://github.com/bambanah/deemix>);
- imagem Docker inspirada no trabalho de [Bockiii](https://gitlab.com/Bockiii/deemix-docker).

Veja também o arquivo [NOTICE.md](./NOTICE.md).

## Licença

Distribuído sob a [GNU General Public License v3.0](./LICENSE.txt). Se você distribuir este software ou uma versão modificada, precisa manter a mesma licença, manter os avisos de copyright e disponibilizar o código-fonte.
