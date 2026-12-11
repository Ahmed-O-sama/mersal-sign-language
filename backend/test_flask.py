from flask import Flask, jsonify

app = Flask(__name__)

@app.route('/test', methods=['GET'])
def test():
    return jsonify({"status": "Flask is working correctly!"})

if __name__ == '__main__':
    print("Starting Flask test server...")
    app.run(host='0.0.0.0', port=5000, debug=True)