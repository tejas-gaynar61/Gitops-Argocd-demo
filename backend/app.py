
import os

from flask import Flask, jsonify
from flask_cors import CORS
from kubernetes import client, config
from kubernetes.client.exceptions import ApiException


# --------------------------------------------------
# Flask application
# --------------------------------------------------

app = Flask(__name__)

CORS(
    app,
    resources={
        r"/api/*": {
            "origins": ["http://localhost:5173"]
        }
    }
)


# --------------------------------------------------
# Kubernetes connection
# --------------------------------------------------

kubernetes_connected = False
v1 = None
apps_v1 = None

try:
    # Running inside Kubernetes
    if os.environ.get("KUBERNETES_SERVICE_HOST"):
        config.load_incluster_config()
        print("Using Kubernetes in-cluster ServiceAccount!")

    # Running outside Kubernetes (local development)
    else:
        kubeconfig_path = os.environ.get(
            "KUBECONFIG",
            "/etc/rancher/k3s/k3s.yaml"
        )

        config.load_kube_config(
            config_file=kubeconfig_path
        )

        print("Using local kubeconfig!")
        print(f"Kubeconfig path: {kubeconfig_path}")

    v1 = client.CoreV1Api()
    apps_v1 = client.AppsV1Api()

    kubernetes_connected = True

    print("Kubernetes configuration loaded successfully!")

except Exception as error:
    print(f"Kubernetes connection error: {error}")
    kubernetes_connected = False


# --------------------------------------------------
# Health API
# --------------------------------------------------

@app.route("/api/health", methods=["GET"])
def health():

    return jsonify({
        "status": "online",
        "service": "NEXUS OPS Backend",
        "kubernetes_connected": kubernetes_connected
    })


# --------------------------------------------------
# Kubernetes Nodes API
# --------------------------------------------------

@app.route("/api/nodes", methods=["GET"])
def get_nodes():

    if not kubernetes_connected:
        return jsonify({
            "error": "Kubernetes is not connected"
        }), 503

    try:
        nodes = v1.list_node().items

        result = []

        for node in nodes:

            node_status = "NotReady"

            for condition in node.status.conditions or []:
                if condition.type == "Ready":
                    node_status = (
                        "Ready"
                        if condition.status == "True"
                        else "NotReady"
                    )
                    break

            result.append({
                "name": node.metadata.name,
                "status": node_status,
                "cpu": node.status.capacity.get("cpu", "N/A"),
                "memory": node.status.capacity.get("memory", "N/A"),
                "kubelet_version": (
                    node.status.node_info.kubelet_version
                )
            })

        return jsonify(result)

    except ApiException as error:
        print(f"Nodes API error: {error}")
        return jsonify({
            "error": "Failed to retrieve Kubernetes nodes",
            "details": str(error)
        }), 502

    except Exception as error:
        print(f"Unexpected nodes error: {error}")
        return jsonify({
            "error": "Unexpected error retrieving nodes"
        }), 500


# --------------------------------------------------
# Kubernetes Pods API
# --------------------------------------------------

@app.route("/api/pods", methods=["GET"])
def get_pods():

    if not kubernetes_connected:
        return jsonify({
            "error": "Kubernetes is not connected"
        }), 503

    try:
        pods = v1.list_pod_for_all_namespaces().items

        result = []

        for pod in pods:

            result.append({
                "name": pod.metadata.name,
                "namespace": pod.metadata.namespace,
                "status": (
                    pod.status.phase
                    if pod.status.phase
                    else "Unknown"
                ),
                "node": pod.spec.node_name or "Unscheduled"
            })

        return jsonify(result)

    except ApiException as error:
        print(f"Pods API error: {error}")
        return jsonify({
            "error": "Failed to retrieve Kubernetes pods",
            "details": str(error)
        }), 502

    except Exception as error:
        print(f"Unexpected pods error: {error}")
        return jsonify({
            "error": "Unexpected error retrieving pods"
        }), 500


# --------------------------------------------------
# Kubernetes Deployments API
# --------------------------------------------------

@app.route("/api/deployments", methods=["GET"])
def get_deployments():

    if not kubernetes_connected:
        return jsonify({
            "error": "Kubernetes is not connected"
        }), 503

    try:
        deployments = apps_v1.list_deployment_for_all_namespaces().items

        result = []

        for deployment in deployments:

            desired = deployment.spec.replicas or 0
            ready = deployment.status.ready_replicas or 0
            available = deployment.status.available_replicas or 0

            result.append({
                "name": deployment.metadata.name,
                "namespace": deployment.metadata.namespace,
                "desired": desired,
                "ready": ready,
                "available": available
            })

        return jsonify(result)

    except ApiException as error:
        print(f"Deployments API error: {error}")
        return jsonify({
            "error": "Failed to retrieve Kubernetes deployments",
            "details": str(error)
        }), 502

    except Exception as error:
        print(f"Unexpected deployments error: {error}")
        return jsonify({
            "error": "Unexpected error retrieving deployments"
        }), 500


# --------------------------------------------------
# Run Flask application
# --------------------------------------------------

if __name__ == "__main__":
    app.run(
        host="0.0.0.0",
        port=5000,
        debug=False
    )
