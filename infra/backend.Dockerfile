FROM node:22-alpine
WORKDIR /app
COPY package.json ./
COPY apps/backend/package.json apps/backend/package.json
RUN npm install
COPY . .
WORKDIR /app/apps/backend
RUN npm run build
CMD ["npm", "run", "start"]
