def sub(f,*rs):
    s=open(f).read()
    for a,b in rs:
        assert a in s,(f,a[:70]); s=s.replace(a,b)
    open(f,'w').write(s)
