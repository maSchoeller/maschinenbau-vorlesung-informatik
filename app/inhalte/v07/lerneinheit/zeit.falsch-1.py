# Fehler: mal 0.1 statt durch 10, die Reste der Kommazahl bleiben (zeit(7) ist 0.7000000000000001)
def zeit(zehntel):
    return zehntel * 0.1

print(zeit(36000))
print(zeit(36000) == 3600)
