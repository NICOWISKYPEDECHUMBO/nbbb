# Central Waldenir - Vite + Supabase

Projeto pronto para colar a URL e a anon key do Supabase dentro do próprio app.

## O que faz

- Upload direto de imagem do celular/PC
- Tarefa de texto, imagem ou misto
- Tarefas penduradas na mesa
- Arrastar tarefas como quadro físico
- Clique na tarefa para abrir no centro
- Pintura com dedo ou mouse para concluir
- Se fechar no meio, a pintura parcial fica salva
- 100% concluído = arquiva automaticamente
- Porta-arquivo com lista de arquivadas
- Auto-sync em tempo real com Supabase
- Delete apaga tarefa selecionada
- Delete dentro do modo foco limpa a pintura; Delete de novo apaga a tarefa

## Como usar

### 1) Instale

```bash
npm install
npm run dev
```

### 2) Configure o Supabase

No painel do Supabase:

- crie um projeto
- abra o SQL Editor
- cole o conteúdo do arquivo `supabase-schema.sql`
- rode o script
- pegue a URL e a anon key em `Settings > API`

### 3) Cole a URL e a key no app

O app salva as credenciais no navegador para reconectar sozinho.

## Observação importante

Esse modelo usa a anon key e políticas abertas para simplificar seu uso pessoal. Se você publicar o app em modo público, qualquer pessoa com acesso à página poderá usar esse banco. Para uso privado pessoal está ok; para uso público de verdade, o ideal é adicionar autenticação.

## Deploy na Vercel

- suba esta pasta para um repositório GitHub
- importe o repositório na Vercel
- Framework: Vite
- Build command: `npm run build`
- Output directory: `dist`

Também dá para rodar local e usar sem deploy.
