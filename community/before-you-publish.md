---
kind: skill
title.tr: Yayından önce
title.en: Before you publish
about.tr: Siteyi ya da depoyu herkese açmadan önce sızıntı, eksik ve kırıkları arar.
about.en: Looks for leaks, gaps and breakage before a site or repo goes public.
author: Sobremesa Digital
tags: guvenlik, yayin
when: Use before making a repository public, launching a site or publishing a package.
---

# Before you publish

Check and report. Do not publish anything yourself.

## Leaks

- Credentials and private addresses in the files AND in the whole git history
- Personal data: names, e-mails, home folder paths, real customer data in examples and screenshots
- Internal notes and to-do files
- If a credential was ever committed, it must be revoked. Deleting the file is not enough

## Legal

- A license file exists and matches the manifest
- Fonts, images and copied code allow this use, and their notices are included

## For a stranger

- Follow the README from a clean folder, exactly as written. Fix every step that fails
- Links work. Examples run
- The first screen says what this is and who it is for

## For a site

- Title, description, icon and share image
- Works on a phone, over a slow connection and with an unknown address
- Forms reach a real person

Report three groups: must fix before publishing, should fix, fine. Say plainly what you could not check.
