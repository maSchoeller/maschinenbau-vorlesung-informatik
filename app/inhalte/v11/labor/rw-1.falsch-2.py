from roboter import *

for zeichen in lies():
    if zeichen == "V":
        vor()
    elif zeichen == "L":
        links()
    elif zeichen == "R":
        rechts()
    elif zeichen == "N":
        nimm()
    elif zeichen == "A":
        ablegen()
    else:
        for i in range(int(zeichen)):
            vor()
