"""Server loopback SignLearn. Jalankan dari Python 3.10+ tanpa instalasi pip."""
import os, threading, webbrowser
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
class Static(SimpleHTTPRequestHandler):
    extensions_map={**SimpleHTTPRequestHandler.extensions_map, '.mjs':'text/javascript',
                    '.wasm':'application/wasm','.js':'text/javascript','.onnx':'application/octet-stream'}
if __name__=='__main__':
    os.chdir(Path(__file__).resolve().parent)
    for port in range(8000,8021):
        try:
            httpd=ThreadingHTTPServer(('127.0.0.1',port),Static)
            break
        except OSError:
            continue
    else:
        raise SystemExit("Port 8000–8020 sedang terpakai.")
    url='http://127.0.0.1:'+str(port)+'/'
    print('SignLearn •',url,'| Tekan Ctrl+C untuk berhenti.',flush=True)
    threading.Timer(.7,webbrowser.open,args=[url]).start()
    try:httpd.serve_forever()
    except KeyboardInterrupt: pass
    finally:httpd.server_close()
