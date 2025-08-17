import http.server, socketserver, webbrowser, os
PORT = 8000
os.chdir(os.path.dirname(__file__))
with socketserver.TCPServer(("", PORT), http.server.SimpleHTTPRequestHandler) as httpd:
    print("Serving at http://localhost:%d/public/index.html" % PORT)
    try: webbrowser.open("http://localhost:%d/public/index.html" % PORT)
    except: pass
    httpd.serve_forever()
