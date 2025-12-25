FROM node:22.14.0-alpine

RUN apk add --no-cache bash
RUN npm i -g @nestjs/cli typescript ts-node

COPY package*.json /tmp/app/
RUN cd /tmp/app && npm install --legacy-peer-deps

COPY . /usr/src/app
RUN cp -a /tmp/app/node_modules /usr/src/app

COPY ./startup.prod.sh /opt/startup.prod.sh
RUN chmod +x /opt/startup.prod.sh
RUN sed -i 's/\r//g' /opt/startup.prod.sh

WORKDIR /usr/src/app
RUN npm run build

# Expose the port that the app runs on
EXPOSE 3000

CMD ["/opt/startup.prod.sh"]
