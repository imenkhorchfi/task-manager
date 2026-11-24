
from flask import Flask, jsonify, request
from flask_cors import CORS
from pymongo import MongoClient
from bson.objectid import ObjectId
import os

app = Flask(__name__)
CORS(app)

# Connexion à MongoDB
mongo_uri = os.getenv(
    "MONGO_URI",
    "mongodb://localhost:27017/"
)

client = MongoClient(mongo_uri)
db = client["task_manager"]
tasks = db["tasks"]


# Vérifier le fonctionnement de l'API
@app.route("/")
def home():
    return jsonify({
        "message": "Bienvenue sur Task Manager API !"
    })


# Lire toutes les tâches
@app.route("/api/tasks", methods=["GET"])
def get_tasks():
    result = []

    for task in tasks.find():
        task["_id"] = str(task["_id"])
        result.append(task)

    return jsonify(result)


# Ajouter une tâche
@app.route("/api/tasks", methods=["POST"])
def add_task():
    data = request.get_json()

    if not data or not data.get("title"):
        return jsonify({"error": "Le titre est obligatoire"}), 400

    task = {
        "title": data["title"],
        "description": data.get("description", ""),
        "completed": False
    }

    result = tasks.insert_one(task)
    task["_id"] = str(result.inserted_id)

    return jsonify(task), 201


# Modifier une tâche
@app.route("/api/tasks/<task_id>", methods=["PUT"])
def update_task(task_id):
    try:
        object_id = ObjectId(task_id)
    except Exception:
        return jsonify({"error": "Identifiant invalide"}), 400

    data = request.get_json() or {}

    update_data = {}

    if "title" in data:
        update_data["title"] = data["title"]

    if "description" in data:
        update_data["description"] = data["description"]

    if "completed" in data:
        update_data["completed"] = data["completed"]

    result = tasks.update_one(
        {"_id": object_id},
        {"$set": update_data}
    )

    if result.matched_count == 0:
        return jsonify({"error": "Tâche introuvable"}), 404

    return jsonify({"message": "Tâche modifiée avec succès"})


# Supprimer une tâche
@app.route("/api/tasks/<task_id>", methods=["DELETE"])
def delete_task(task_id):
    try:
        object_id = ObjectId(task_id)
    except Exception:
        return jsonify({"error": "Identifiant invalide"}), 400

    result = tasks.delete_one({"_id": object_id})

    if result.deleted_count == 0:
        return jsonify({"error": "Tâche introuvable"}), 404

    return jsonify({"message": "Tâche supprimée avec succès"})


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000)
