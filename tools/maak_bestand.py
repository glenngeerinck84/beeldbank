#!/usr/bin/env python3
"""Voegt index.html, index-data.js en app.js samen tot een enkel bestand: beeldbank.html"""
import os
m=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..')
h=open(os.path.join(m,'index.html'),encoding='utf-8').read()
for f in('index-data.js','verwant.js','app.js'):
    js=open(os.path.join(m,f),encoding='utf-8').read().replace('</script','<\\/script')
    h=h.replace('<script src="%s?v=15"></script>'%f,'<script>'+js+'</script>')
open(os.path.join(m,'beeldbank.html'),'w',encoding='utf-8').write(h)
