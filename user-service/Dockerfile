FROM node:20-alpine

WORKDIR /app

COPY packag*.json ./

RUN npm ci

COPY . .

EXPOSE 4000

CMD ["npm" , "start"]
