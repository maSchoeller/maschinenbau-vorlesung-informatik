from roboter import *

nachricht = ""
while frei():
    vor()
    nachricht = nachricht + lies()
print(nachricht)
