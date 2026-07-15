FROM node:20-bookworm-slim

WORKDIR /app

COPY package*.json ./

RUN npm install --omit=dev

COPY . .

RUN mkdir -p uploads/users uploads/people

EXPOSE 5000

CMD ["npm", "start"]