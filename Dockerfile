FROM php:8.3-apache
# add configuration here as needed
RUN a2enmod rewrite

RUN docker-php-ext-install pdo pdo_mysql

COPY ./php/src /var/www/html/

EXPOSE 80

