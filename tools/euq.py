import json,urllib.request,urllib.parse
def q(s,**k):return json.load(urllib.request.urlopen('https://api.europeana.eu/record/v2/search.json?'+urllib.parse.urlencode({'wskey':'api2demo','query':s,'thumbnail':'true','profile':'minimal',**k}),timeout=40))
