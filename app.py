from flask import Flask, render_template, request, jsonify

app = Flask(__name__)

# Simple AI logic (can replace with ML model later)
def classify_message(msg):
    msg = msg.lower()
    if "earthquake" in msg:
        return "earthquake"
    elif "flood" in msg:
        return "flood"
    elif "fire" in msg:
        return "fire"
    elif "cyclone" in msg:
        return "cyclone"
    elif "pandemic" in msg:
        return "pandemic"
    else:
        return "unknown"

@app.route('/')
def home():
    return render_template('index.html')

@app.route('/about')
def about():
    return render_template('about.html')

@app.route('/chat')
def chat():
    return render_template('chat.html')

@app.route('/classify', methods=['POST'])
def classify():
    data = request.get_json()
    message = data['message']
    prediction = classify_message(message)
    return jsonify({"prediction": prediction})

@app.route('/save_chat', methods=['POST'])
def save_chat():
    # You can connect DB here later
    return jsonify({"status": "saved"})

if __name__ == '__main__':
    app.run(debug=True)