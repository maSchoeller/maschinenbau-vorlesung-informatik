# Zeit in Sekunden, gezählt in Zehntelsekunden
def zeit(zehntel):
    summe = 0.0
    for i in range(zehntel):
        summe = summe + 0.1
    return summe

print(zeit(36000))
print(zeit(36000) == 3600)
