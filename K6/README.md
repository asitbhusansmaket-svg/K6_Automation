# K6 Performance Test Suite

Start with [K6_KT_GUIDE.md](/d:/Eclipse/K6/K6_KT_GUIDE.md).

That document explains:

- repository structure
- K6 concepts used in this project
- code flow of the main scripts
- how each folder is used
- how a junior engineer can study, run, and extend the suite

Typical run commands:

```powershell
k6 run smoke/login.smoke.js
k6 run smoke/branchManagement.smoke.js
k6 run load/cart.load.js
k6 run soak/branchManagement.soak.js
```
