def wzory(a):
    def wzor_vw(a):
        return  a / 1920 * 100
    wzor_vh =  a / 100 *1080 
    return str(round(wzor_vw(wzor_vh),3))+"vw"
while True :
    px = int(input("Podaj px :"))
    for a in range(1 , 15):
        print(f"{a} --- {wzory(a)}")
    print(wzory(px))