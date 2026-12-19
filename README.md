# 🎁 Amigo Invisible (Sorteo 100% Secreto)

Aplicación web hecha con **Next.js** y lista para desplegar en **Vercel** que organiza un sorteo de Amigo Invisible y envía los correos automáticamente desde una **cuenta de Gmail secundaria**, evitando que el organizador pueda ver los resultados.

## Características principales

- **Importación rápida de correos**: añade participantes uno a uno o pega toda tu lista de golpe (`Nombre, correo@gmail.com` o solo los correos).
- **Exclusiones**: impide que parejas o familiares se regalen entre sí (mutuas o unidireccionales).
- **Cero spoilers garantizado**:
  - Los emparejamientos se calculan en memoria en el servidor con aleatoriedad criptográfica y **nunca se guardan ni se imprimen en logs**.
  - **Modo «Sobre secreto cifrado» (por defecto)**: el correo incluye un enlace cifrado con AES-256-GCM (`/revelar/[token]`) que abre una tarjeta interactiva. Así, ni siquiera mirando la carpeta **Enviados** del Gmail secundario se ven los nombres.
  - **Modo directo**: el nombre de la persona asignada aparece directamente en el correo.
- **Correo de prueba**: comprueba que la conexión con Gmail funciona antes de lanzar el sorteo real.
- **Protección opcional con contraseña**: define `ORGANIZER_PASSWORD` para que solo tú puedas lanzar sorteos.

## Configurar la cuenta de Gmail secundaria

1. Crea una cuenta de Gmail secundaria solo para el sorteo (por ejemplo `sorteo.amigoinvisible@gmail.com`).
2. Entra en [myaccount.google.com/security](https://myaccount.google.com/security) con esa cuenta y activa la **Verificación en dos pasos**.
3. En el buscador superior de la cuenta de Google busca **«Contraseñas de aplicaciones»** (App Passwords) y crea una nueva con el nombre `Amigo Invisible`.
4. Copia la contraseña de 16 caracteres que genera Google.
5. Configura estas variables de entorno en **Vercel** (o en `.env.local` para local):

```env
GMAIL_USER=tu-correo-secundario@gmail.com
GMAIL_APP_PASSWORD=xxxx xxxx xxxx xxxx
GMAIL_SENDER_NAME=Amigo Invisible
ORGANIZER_PASSWORD=opcional-tu-clave-secreta
```

6. Cierra sesión en esa cuenta de Gmail en tu navegador y ¡a jugar sin spoilers!

## Desarrollo local

```bash
npm install
cp .env.example .env.local
# Rellena .env.local con tus credenciales
npm run dev
```
