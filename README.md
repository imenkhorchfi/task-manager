# Task Manager – Application de gestion des tâches

## 1. Présentation du projet

**Task Manager** est une application web de gestion des tâches développée dans le cadre du projet universitaire de Cloud Computing et de conteneurisation.

L'objectif principal est de permettre aux utilisateurs de gérer leurs tâches quotidiennes à travers une interface simple et intuitive, tout en utilisant une architecture basée sur plusieurs services indépendants.

Le projet met en pratique plusieurs technologies modernes :
- HTML, CSS et JavaScript pour le Frontend.
- Python et Flask pour le Backend.
- MongoDB pour la gestion des données.
- Docker et Docker Compose pour la conteneurisation.
- Kubernetes et Minikube pour l'orchestration des conteneurs.
- Git et GitHub pour la gestion des versions et le travail collaboratif.

## 2. Objectifs du projet

Les principaux objectifs sont :

- Développer une application web de gestion des tâches.
- Séparer le Frontend, le Backend et la base de données.
- Mettre en place une communication entre les différents services à travers une API REST.
- Stocker les tâches dans une base de données MongoDB.
- Conteneuriser chaque composant avec Docker.
- Déployer l'application dans un environnement Kubernetes.
- Comprendre le fonctionnement de Docker Compose, des Pods et des Services Kubernetes.
- Utiliser GitHub pour partager et sauvegarder le travail.

## 3. Architecture générale

L'application repose sur une architecture en trois couches :

1. **Frontend :** interface utilisateur permettant d'ajouter, afficher et gérer les tâches.
2. **Backend :** serveur Flask qui reçoit les requêtes HTTP et communique avec MongoDB.
3. **Base de données :** MongoDB assure le stockage permanent des tâches.

### Schéma de l'architecture

```text
             UTILISATEUR
                  |
                  v
          FRONTEND (HTML/CSS/JS)
             Port 8080
                  |
                  | HTTP / REST API
                  v
           BACKEND (FLASK)
              Port 5000
                  |
                  | PyMongo
                  v
             MONGODB
              Port 27017
                  |
                  v
          Base : task_manager
          Collection : tasks
```

Chaque composant fonctionne dans un conteneur indépendant.

## 4. Technologies utilisées

| Technologie | Rôle |
|---|---|
| HTML5 | Structure de l'interface |
| CSS3 | Mise en forme et design |
| JavaScript | Interactions et appels API |
| Python | Langage du Backend |
| Flask | Développement de l'API REST |
| Flask-CORS | Gestion des requêtes entre origines |
| PyMongo | Communication avec MongoDB |
| MongoDB | Base de données NoSQL |
| Docker | Création et exécution des conteneurs |
| Docker Compose | Gestion des services |
| Kubernetes | Orchestration des conteneurs |
| Minikube | Exécution locale de Kubernetes |
| Git / GitHub | Gestion du code source |

## 5. Fonctionnalités de l'application

L'application propose les fonctionnalités suivantes :

- Ajouter une nouvelle tâche.
- Afficher la liste des tâches.
- Marquer une tâche comme terminée.
- Supprimer une tâche.
- Rechercher des tâches.
- Filtrer les tâches selon leur état.
- Trier les tâches.
- Organiser les tâches par catégories :
  - Travail
  - Personnel
  - Études
- Afficher des statistiques sur les tâches.

Les tâches sont stockées dans MongoDB. Les informations de catégorie et de date sont conservées localement dans le navigateur dans la version actuelle.

## 6. Structure du projet

```text
task-manager-propre/
│
├── backend/
│   ├── app.py
│   ├── requirements.txt
│   └── Dockerfile
│
├── frontend/
│   ├── index.html
│   ├── style.css
│   ├── script.js
│   └── Dockerfile
│
├── kubernetes/
│   ├── mongodb.yaml
│   ├── backend-deployment.yaml
│   ├── backend-service.yaml
│   ├── frontend-deployment.yaml
│   └── frontend-service.yaml
│
├── docker-compose.yml
├── README.md
└── .gitignore
```

## 7. Développement du Backend

Le Backend est développé avec Python et Flask.

Il expose une API REST permettant au Frontend de communiquer avec MongoDB.

### Les routes de l'API

| Méthode HTTP | Route | Description |
|---|---|---|
| GET | `/api/tasks` | Récupérer toutes les tâches |
| POST | `/api/tasks` | Ajouter une nouvelle tâche |
| PUT | `/api/tasks/<task_id>` | Modifier une tâche |
| DELETE | `/api/tasks/<task_id>` | Supprimer une tâche |

### Exemple de données

Une tâche est représentée sous la forme suivante :

```json
{
  "title": "Préparer le projet",
  "description": "Finaliser le travail",
  "completed": false
}
```

### Configuration MongoDB

La base de données utilisée est :

- Nom de la base : `task_manager`
- Nom de la collection : `tasks`
- Port MongoDB : `27017`

La connexion est configurée avec la variable d'environnement `MONGO_URI`.

Dans Docker Compose :

```text
mongodb://mongodb:27017/
```

Dans Kubernetes, le Backend utilise également le nom du service MongoDB pour communiquer avec la base de données.

## 8. Conteneurisation avec Docker

Chaque partie de l'application possède son propre Dockerfile.

### Backend

Le Dockerfile du Backend utilise l'image Python 3.12 slim.

Il permet de :
- Installer les dépendances Python.
- Copier le code source.
- Exposer le port 5000.
- Démarrer l'application Flask.

### Frontend

Le Dockerfile du Frontend utilise l'image Nginx Alpine.

Il permet de :
- Copier les fichiers HTML, CSS et JavaScript.
- Servir l'application avec Nginx.
- Exposer le port 80.

### MongoDB

Le projet utilise l'image officielle MongoDB 7.

Les données sont conservées dans un volume Docker nommé `mongodb_data`.

## 9. Exécution avec Docker Compose

Docker Compose permet de démarrer les trois services simultanément.

### Prérequis

- Docker Desktop installé.
- Docker Desktop démarré.
- Git installé.

### Étape 1 : Accéder au projet

```powershell
cd "C:\Users\INFOKOM\Desktop\cours li3\Cloud\task-manager-propre"
```

### Étape 2 : Construire les images et démarrer les services

```powershell
docker compose up -d --build
```

### Étape 3 : Vérifier les conteneurs

```powershell
docker compose ps
```

Les trois services doivent être démarrés :
- task-manager-frontend
- task-manager-backend
- task-manager-mongodb

### Étape 4 : Accéder à l'application

Frontend :

http://localhost:8080

Backend :

http://localhost:5000

API des tâches :

http://localhost:5000/api/tasks

### Étape 5 : Consulter les logs

```powershell
docker compose logs
```

Pour consulter uniquement les logs du Backend :

```powershell
docker compose logs backend
```

### Étape 6 : Arrêter les services

```powershell
docker compose down
```

Pour supprimer également le volume de données, il faut utiliser `docker compose down -v`. Cette commande supprime les données MongoDB persistées dans ce volume.

## 10. Déploiement avec Kubernetes et Minikube

Après la conteneurisation, le projet est également déployé sur Kubernetes à l'aide de Minikube.

Kubernetes permet de gérer les différents composants sous forme de Pods et de Services.

### Les ressources Kubernetes

**MongoDB :**
- PersistentVolumeClaim pour la persistance des données.
- Deployment pour gérer le Pod MongoDB.
- Service ClusterIP pour permettre la communication interne.

**Backend :**
- Deployment pour déployer l'application Flask.
- Service ClusterIP pour exposer le Backend à l'intérieur du cluster.

**Frontend :**
- Deployment pour déployer l'application Nginx.
- Service NodePort pour accéder à l'interface depuis l'extérieur du cluster.

### Étape 1 : Démarrer Minikube

```powershell
minikube start --driver=docker
```

Si Minikube n'est pas ajouté au PATH sous Windows :

```powershell
& "C:\minikube\minikube.exe" start --driver=docker
```

### Étape 2 : Vérifier le cluster

```powershell
kubectl get nodes
```

### Étape 3 : Construire les images Docker

```powershell
docker build -t task-manager-backend:1.0 ./backend

docker build -t task-manager-frontend:1.0 ./frontend
```

### Étape 4 : Charger les images dans Minikube

```powershell
minikube image load task-manager-backend:1.0

minikube image load task-manager-frontend:1.0
```

### Étape 5 : Déployer MongoDB

```powershell
kubectl apply -f kubernetes/mongodb.yaml
```

### Étape 6 : Déployer le Backend

```powershell
kubectl apply -f kubernetes/backend-deployment.yaml

kubectl apply -f kubernetes/backend-service.yaml
```

### Étape 7 : Déployer le Frontend

```powershell
kubectl apply -f kubernetes/frontend-deployment.yaml

kubectl apply -f kubernetes/frontend-service.yaml
```

### Étape 8 : Vérifier les Pods

```powershell
kubectl get pods
```

Les Pods attendus sont :
- mongodb
- backend
- frontend

Leur état attendu est `Running`.

### Étape 9 : Vérifier les Services

```powershell
kubectl get services
```

Les services attendus sont :
- mongodb : ClusterIP, port 27017.
- backend : ClusterIP, port 5000.
- frontend : NodePort, port 80.

### Étape 10 : Accéder à l'application

```powershell
minikube service frontend
```

Si Minikube n'est pas dans le PATH :

```powershell
& "C:\minikube\minikube.exe" service frontend
```

Cette commande ouvre l'interface dans le navigateur.

**Remarque :** pour tester les appels de l'interface au Backend dans Kubernetes, le port du service Backend peut être transféré vers l'ordinateur local :

```powershell
kubectl port-forward service/backend 5000:5000
```

Le transfert doit rester actif dans un terminal pendant le test. L'adresse API utilisée par le navigateur doit alors être accessible sur `http://localhost:5000/api/tasks`.

## 11. Tests réalisés

Plusieurs tests ont été effectués pour vérifier le fonctionnement de l'application.

### Test 1 : Vérification des conteneurs Docker

Commande :

```powershell
docker compose ps
```

Résultat attendu : les trois conteneurs sont en état `Up`.

### Test 2 : Vérification de l'API

Commande :

```powershell
curl.exe http://localhost:5000/api/tasks
```

Résultat : l'API retourne les tâches enregistrées au format JSON.

### Test 3 : Ajout d'une tâche

Une tâche de test a été ajoutée depuis l'interface.

Résultat : la tâche a été retrouvée dans la réponse de l'API, confirmant son enregistrement dans MongoDB.

### Test 4 : Vérification de Kubernetes

Commandes :

```powershell
kubectl get pods

kubectl get services
```

Résultat : les trois Pods MongoDB, Backend et Frontend ont été vérifiés en état `Running`, et les services Kubernetes sont présents.

### Test 5 : Accès au Frontend Kubernetes

Commande :

```powershell
minikube service frontend
```

Résultat : l'interface web s'affiche correctement.

## 12. Travail collaboratif avec Git et GitHub

Le projet a été réalisé en collaboration à l'aide de Git et GitHub.

Le dépôt distant utilisé est :

https://github.com/imenkhorchfi/task-manager

La branche de travail utilisée est :

`frontend-sourour`

### Commandes Git principales

Vérifier les modifications :

```powershell
git status
```

Ajouter les fichiers :

```powershell
git add .
```

Créer un commit :

```powershell
git commit -m "Description des modifications"
```

Envoyer les modifications sur GitHub :

```powershell
git push ami frontend-sourour
```

## 13. Conclusion

Ce projet nous a permis de mettre en pratique les concepts fondamentaux du Cloud Computing, de la conteneurisation et de l'orchestration des applications.

Nous avons développé une application web composée de trois services indépendants : Frontend, Backend et MongoDB.

Docker Compose a facilité le démarrage et la gestion de ces services, tandis que Kubernetes et Minikube ont permis de découvrir le déploiement et l'orchestration des conteneurs.

Ce travail nous a également permis de comprendre l'importance de la communication entre les services, de la persistance des données et de la collaboration avec GitHub.

**Le projet constitue une mise en pratique des principales étapes du cycle de vie d'une application conteneurisée, depuis son développement jusqu'à son déploiement local avec Kubernetes.**

---

**Projet universitaire : Task Manager**

**Domaine :** Cloud Computing et Conteneurisation

**Technologies principales :** Flask, MongoDB, Docker, Docker Compose, Kubernetes et Minikube.
