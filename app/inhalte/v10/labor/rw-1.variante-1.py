from roboter import *

while not am_ziel():
    rechts()
    while not frei():
        links()
    vor()
