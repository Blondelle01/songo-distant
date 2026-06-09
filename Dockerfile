FROM php:8.2-apache

# Installer les extensions de bases de données (MySQL pour ton PC, PostgreSQL pour Render)
RUN apt-get update && apt-get install -y libpq-dev \
    && docker-php-ext-install pdo pdo_mysql pdo_pgsql

# Copier tous les fichiers du projet Songo dans le dossier web d'Apache
COPY . /var/www/html/

# Donner les droits d'accès nécessaires à Apache
RUN chown -R www-data:www-data /var/www/html/

EXPOSE 80