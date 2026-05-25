# Dockerfile para dys-ml-auth-app
FROM node:20-slim

# Directorio de trabajo
WORKDIR /app

# Copiar definición de dependencias e instalarlas
COPY package.json pnpm-lock.yaml ./
RUN corepack enable && corepack prepare pnpm@10.24.0 --activate
RUN pnpm install --prod --frozen-lockfile --ignore-scripts

# Copiar el resto del código
COPY . .

# Puerto en el que escuchará la aplicación
ENV PORT=8080
EXPOSE 8080

# Comando de arranque
ENTRYPOINT ["node", "src/app.js"]
