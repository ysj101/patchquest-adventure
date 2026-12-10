// 同梱する教材アプリと課題パックの登録。パックの追加はここへの登録だけで行い、
// コアUIに課題 ID の分岐を入れない（spec §11.3）
import { boardApp } from '../apps/board';
import { ferryDeskApp } from '../apps/ferry-desk';
import { memoApp } from '../apps/memo';
import { portalApp } from '../apps/portal';
import { linuxApp } from '../apps/shell/linux';
import { cspPack } from '../missions/csp';
import { errorLeakPack } from '../missions/error-leak';
import { ferryNoticePack } from '../missions/ferry-notice';
import { filePermissionPack } from '../missions/file-permission';
import { htmlTagsPack } from '../missions/html-tags';
import { leftoverBackupPack } from '../missions/leftover-backup';
import { idorPack } from '../missions/idor';
import { massAssignmentPack } from '../missions/mass-assignment';
import { leakedKeyPack } from '../missions/leaked-key';
import { jwtSignaturePack } from '../missions/jwt-signature';
import { onboardingPack } from '../missions/onboarding';
import { openRedirectPack } from '../missions/open-redirect';
import { postmessageOriginPack } from '../missions/postmessage-origin';
import { redosPack } from '../missions/redos';
import { storedXssPack } from '../missions/stored-xss';
import { sqliPack } from '../missions/sqli';
import { sqlWherePack } from '../missions/sql-where';
import { sudoMisconfigPack } from '../missions/sudo-misconfig';
import { unverifiedUpdatePack } from '../missions/unverified-update';
import { xxePack } from '../missions/xxe';
import type { Catalog } from '../runtimes/browser/app-module';

/** 検証環境で扱う教材ライブラリ。公開ビルドで使う教材は index.ts で選ぶ。 */
export const catalog: Catalog = {
  apps: [
    memoApp,
    ferryDeskApp,
    linuxApp,
    boardApp,
    portalApp,
  ],
  packs: [
    onboardingPack,
    ferryNoticePack,
    errorLeakPack,
    idorPack,
    storedXssPack,
    cspPack,
    sqliPack,
    jwtSignaturePack,
    sudoMisconfigPack,
    unverifiedUpdatePack,
    xxePack,
    leakedKeyPack,
    postmessageOriginPack,
    redosPack,
    openRedirectPack,
    massAssignmentPack,
    filePermissionPack,
    sqlWherePack,
    htmlTagsPack,
    leftoverBackupPack,
  ],
};
