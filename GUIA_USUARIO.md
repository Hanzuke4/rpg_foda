# Como rodar e compartilhar o C.R.I.S. Ordem Paranormal

## Opção 1: Rodar localmente (para você)

### Pré-requisitos
- **Node.js 18+** instalado
  - Baixe em: https://nodejs.org/
  - Verifique: `node --version` (deve mostrar v18 ou superior)

### Passos
```bash
# 1. Entre na pasta do projeto
cd caminho/para/scratch-2026-12-15-3c793a

# 2. Instale as dependências (só na primeira vez)
npm install

# 3. Inicie o servidor de desenvolvimento
npm run dev
```

### Acesse
- Abra o navegador em: **http://localhost:3000**
- O terminal mostrará algo como:
  ```
  VITE v5.x.x  ready in 300ms
  ➜  Local:   http://localhost:3000/
  ➜  Network: http://192.168.1.XX:3000/
  ```

---

## Opção 2: Seus amigos na mesma rede (Wi-Fi/cabo)

Use o endereço **Network** que aparece no terminal (ex: `http://192.168.1.XX:3000/`):

1. Descubra seu IP local:
   - Windows: `ipconfig` no terminal → procure "IPv4 Address"
   - Ou use o IP que o Vite mostra na linha "Network"

2. Seus amigos abrem esse IP no navegador deles (precisam estar no mesmo Wi-Fi/redes)

⚠️ **Firewall do Windows** pode bloquear. Se não funcionar:
- Permita "Node.js" no Firewall do Windows
- Ou desative temporariamente para testar

---

## Opção 3: Túnel público (acesso de qualquer lugar)

### Ngrok (mais fácil)
```bash
# Instale o ngrok: https://ngrok.com/download
# Depois, em outro terminal:
ngrok http 3000
```
Vai gerar uma URL pública tipo: `https://abc123.ngrok-free.app`
- Compartilhe essa URL com qualquer pessoa
- Funciona de qualquer lugar do mundo
- Gratuito para uso pessoal

### Alternativas ao Ngrok
- **Cloudflare Tunnel** (gratuito, mais estável): `cloudflared tunnel --url http://localhost:3000`
- **localtunnel**: `npx localtunnel --port 3000`
- **VS Code Port Forwarding**: Se usa VS Code, clique na porta 3000 no painel "Ports" → "Forward a Port"

---

## Opção 4: Deploy permanente (hospedagem gratuita)

### Vercel (recomendado - mais fácil)
1. Crie conta em https://vercel.com
2. Conecte seu GitHub/GitLab
3. Faça push do projeto para um repositório
4. Importe no Vercel → Deploy automático
5. Ganha URL permanente: `https://cris-ordem-paranormal.vercel.app`

### Netlify
1. Conecte repositório em https://netlify.com
2. Build command: `npm run build`
3. Publish directory: `dist`
4. Deploy automático

### GitHub Pages
1. No repositório: Settings → Pages
2. Source: "GitHub Actions"
3. Crie `.github/workflows/deploy.yml`:
```yaml
name: Deploy to GitHub Pages
on:
  push:
    branches: [main]
jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
      - run: npm ci && npm run build
      - uses: peaceiris/actions-gh-pages@v3
        with:
          github_token: ${{ secrets.GITHUB_TOKEN }}
          publish_dir: ./dist
```
4. URL: `https://seu-usuario.github.io/nome-do-repo`

---

## Opção 5: Build estático + servidor próprio

Se tem um servidor (VPS, Raspberry Pi, NAS):

```bash
# 1. Build de produção
npm run build

# 2. Arquivos ficam em ./dist/
# 3. Sirva com qualquer servidor web:
#    - Nginx/Apache: aponte para a pasta dist/
#    - Python: cd dist && python -m http.server 8080
#    - Node: npx serve dist -p 8080
#    - Docker: use imagem nginx:alpine com volume em ./dist
```

---

## 📱 Para uso mobile (celular/tablet)

Todas as opções acima funcionam no celular:
- **Opção 2**: Abra o IP da rede no navegador do celular
- **Opção 3**: Abra a URL do ngrok/Cloudflare
- **Opção 4**: Abra a URL do Vercel/Netlify

O app é **PWA-ready** (pode "Instalar" no celular como app nativo).

---

## 🔒 Importante: Dados dos jogadores

### Como funciona o armazenamento
- **LocalStorage/IndexedDB**: Dados ficam **no navegador de cada pessoa**
- Cada jogador tem suas próprias fichas salvas localmente
- **Não há banco de dados central** (a menos que configure Firebase)

### Para compartilhar fichas entre amigos
1. **Exportar/Importar JSON**: Botão "Exportar" → manda arquivo → amigo "Importa"
2. **Link compartilhável**: Botão "Compartilhar" (ícone de link) → copia link → manda pro amigo → ele abre e a ficha importa automaticamente
3. **Backup completo**: Settings → "Baixar Backup" → restaura tudo em outro navegador

### Se quiser sincronização real-time (futuro)
Configure Firebase em `src/firebase/config.js` (veja `config.example.js`):
- Auth: Email/senha ou Google
- Firestore: Sincroniza fichas entre dispositivos
- Realtime: Múltiplos jogadores editando a mesma ficha

---

## 🆘 Problemas comuns

| Problema | Solução |
|----------|---------|
| `npm: command not found` | Instale Node.js em nodejs.org |
| Porta 3000 ocupada | `npm run dev -- --port 3001` |
| Amigos não acessam IP local | Verifique Firewall; use ngrok (Opção 3) |
| Página em branco | Abra DevTools (F12) → Console → veja erros |
| Dados sumiram | Limpeza de cache do navegador? Dados ficam no localStorage |

---

## 📞 Resumo rápido para seus amigos

> **Para testar agora:** Me mande seu IP local ou use ngrok que eu te mando o link.
>
> **Para usar sempre:** Vou fazer deploy no Vercel/Netlify e te mando o link permanente.
>
> **Suas fichas:** Ficam salvas no SEU navegador. Use "Exportar/Importar" ou "Compartilhar link" para trocar fichas comigo.