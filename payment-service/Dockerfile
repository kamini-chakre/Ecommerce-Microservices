FROM node:22-alpine

WORKDIR /app

COPY package*.json ./

RUN npm ci

# Fix vulnerable cross-spawn bundled inside npm
RUN npm install -g cross-spawn@7.1.1 \
    && cp -R /usr/local/lib/node_modules/cross-spawn/. /usr/local/lib/node_modules/npm/node_modules/cross-spawn/ \
    && node -p "require('/usr/local/lib/node_modules/npm/node_modules/cross-spawn/package.json').version"
    
COPY . .

EXPOSE 4004

CMD ["npm", "start"]

