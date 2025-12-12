FROM node:20

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm rebuild bcrypt

RUN npm run build || true

EXPOSE 3000

CMD ["npm", "start"]
