# Deploy Guide

`main`-এ push করলে https://wallet.tusherdev.com/ কীভাবে update হয়। Server cPanel-এ, SSH লাগে না।

```
push main → tests pass → GitHub build → branch "deploy" → cPanel pull + deploy → live
```

| কাজ | File |
|---|---|
| GitHub-এর কাজের ক্রম | `.github/workflows/deploy.yml` |
| Build করা app `deploy` branch-এ রাখা | `deploy/branch.sh` |
| Server-এ live করা | `deploy/server.sh` |
| Live setting দিয়ে check, কোন migration বাকি | `deploy/check.php` |
| Database backup | `deploy/backup.php` |

`deploy` branch-এ হাতে কিছু commit করবেন না, আর force push করবেন না। cPanel শুধু সামনে এগোতে পারে।

## Server-এর setting

cPanel File Manager-এ home folder-এ (`public_html`-এর ভেতরে নয়) `walletapp-deploy.conf` file:

```
LIVE=/home/NAME/walletapp
MODE=check
```

- `LIVE`: live app-এর folder, যেখানে `.env` আছে।
- `MODE`: `check` শুধু দেখে, কিছু বদলায় না। `live` দিলে আসলে deploy হয়।
- `PUBLIC`: web folder `LIVE/public` না হলে তার পথ দিন।
- `PHP`: ঠিক PHP নিজে থেকে না পেলে তার পথ দিন। 8.4.1 বা নতুন লাগে।

Site-এর PHP-ও 8.4 হতে হবে: cPanel → MultiPHP Manager।

## প্রথম deploy (হাতে)

1. Database backup নিন: phpMyAdmin → Export → SQL।
2. cPanel → Git Version Control → Manage: Checked-Out Branch **deploy** বাছুন, Update।
3. `walletapp-deploy.conf` বানান, `MODE=check`।
4. Pull or Deploy → **Update from Remote** → **Deploy HEAD Commit**।
5. Home folder-এর `walletapp-deploy.log` পড়ুন। `CHECKED` থাকলে পথ, PHP আর বাকি migration ঠিক আছে কিনা দেখুন।
6. `MODE=live` করে আবার Deploy HEAD Commit। Log-এ `DONE` আসবে।

## Auto চালু করা

GitHub repo → Settings → Secrets and variables → Actions।

Secrets:

| নাম | কী |
|---|---|
| `CPANEL_HOST` | cPanel-এর ঠিকানা, `https://` আর port ছাড়া |
| `CPANEL_USER` | cPanel username |
| `CPANEL_TOKEN` | cPanel → Manage API Tokens থেকে বানানো token |
| `CPANEL_REPOSITORY` | Git folder-এর পুরো পথ, যেমন `/home/NAME/repositories/walletapp` |

Variables: `DEPLOY_AUTO` = `true`। বন্ধ করতে `false` দিন।

Token দিয়ে পুরো cPanel account চালানো যায়, তাই মেয়াদ দিন আর code বা chat-এ লিখবেন না। Auto চালু করার আগে GitHub → Actions → deploy → Run workflow-এ "Put it on the live site" দিয়ে একবার দেখুন।

## Deploy-এর সময় কী হয়

1. নতুন code live setting দিয়ে চলে কিনা দেখে।
2. Site অল্প সময়ের জন্য বন্ধ হয়।
3. Database backup হয় `~/walletapp-backups`-এ, শেষ ১০টা থাকে। Backup না হলে এখানেই থামে।
4. Code বদলায়, migration চলে, cache হয়।
5. কোনো ধাপ fail করলে আগের code ফেরে আর site খোলে।

`.env`, `storage`, `public/index.php` আর `public/.htaccess`-এ হাত দেয় না।

## মনে রাখবেন

- Fail করলে **code নিজে ফেরে, database ফেরে না**। দরকার হলে `~/walletapp-backups` থেকে phpMyAdmin দিয়ে import করুন। Import করলে backup-এর পরের data হারায়।
- তাই migration-এ column বা table মোছা আলাদা, পরের version-এ করুন।
- Database backup-এ upload করা ছবি থাকে না, ওগুলো `storage/app`-এ।
- `walletapp-deploy.log` খালি থাকলে cPanel-এর নিজের log দেখুন: `~/.cpanel/logs/vc_..._git_deploy.log`।
- Server প্রায় 8 KB-র বড় header নেয় না, 500 দেয় আর কোনো log রাখে না। তাই `AddLinkHeadersForPreloadedAssets` আবার যোগ করবেন না।
- Deploy-এর পর login করা অবস্থায় Dashboard আর Records সরাসরি খুলে দেখুন। Login page ঠিক থাকলেই সব ঠিক, এমন নয়।
- Server-এ `/dev/fd` নেই, তাই `deploy/server.sh`-এ `<( )` বা `>( )` ব্যবহার করবেন না।
- `another deploy is running` এলে আর আসলে কিছু না চললে `~/walletapp-deploy.lock` folder মুছুন।
