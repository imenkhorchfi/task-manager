# 1. Utiliser une image Python
FROM python:3.12-slim

# 2. Créer le dossier de travail
WORKDIR /app

# 3. Copier les dépendances
COPY requirements.txt .

# 4. Installer les bibliothèques
RUN pip install --no-cache-dir -r requirements.txt

# 5. Copier le code Backend
COPY app.py .

# 6. Indiquer le port du Backend
EXPOSE 5000

# 7. Démarrer le serveur
CMD ["python", "app.py"]