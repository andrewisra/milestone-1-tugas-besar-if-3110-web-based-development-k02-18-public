FROM php:8.3-apache
# add configuration here as needed
RUN a2enmod rewrite

RUN docker-php-ext-install pdo pdo_mysql

COPY ./php/src /var/www/html/

RUN mkdir -p /var/www/html/public/uploads && \
    chown -R www-data:www-data /var/www/html/public/uploads && \
    chmod -R 775 /var/www/html/public/uploads
    
EXPOSE 80