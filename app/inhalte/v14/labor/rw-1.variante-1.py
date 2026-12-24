from roboter import *

# Zeile fuer Zeile statt Balken fuer Balken malen.
zahlen = [int(lies())]
while frei():
    vor()
    zahlen.append(int(lies()))

groesste = max(zahlen)
links()
links()
while frei():
    vor()
links()
links()

for reihe in range(1, groesste + 1):
    links()
    vor()
    rechts()
    for i in range(len(zahlen)):
        if zahlen[i] >= reihe:
            if zahlen[i] == groesste:
                male("rot")
            else:
                male("blau")
        if i < len(zahlen) - 1:
            vor()
    links()
    links()
    for i in range(len(zahlen) - 1):
        vor()
    links()
    links()
