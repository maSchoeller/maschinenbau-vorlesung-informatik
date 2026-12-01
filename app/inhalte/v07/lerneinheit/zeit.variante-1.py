# Zeit in Sekunden, gezählt in Zehntelsekunden
def zeit(zehntel):
    sekunden = zehntel / 10
    return sekunden

print(zeit(36000))
print(zeit(36000) == 3600)
