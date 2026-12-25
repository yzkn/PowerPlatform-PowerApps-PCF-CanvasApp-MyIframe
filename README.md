# MyIframe

Power Apps に iframe (インライン フレーム) を埋め込むためのコード コンポーネントです。キャンバスアプリとモデル駆動型アプリで使用します。

![キャンバスアプリの画面 (1.1.0)](_Images/App01.png)

画像は 1.1.0 の画面です。1.2.0 では、ページの上に [新しいタブで開く] のリンクが表示されます。

## プロパティ

| 名前 | 内容 | 必須 |
|---|---|---|
| `urlValue` | 表示するページの URL。`https://` で始まる URL だけを指定できる | はい |
| `frameWidthValue` | 幅 (ピクセル)。空の場合は、コントロールまたはフォームの幅に合わせる | いいえ |
| `frameHeightValue` | 高さ (ピクセル)。空の場合、キャンバスアプリではコントロールの高さに合わせる。モデル駆動型アプリでは 600 になる | いいえ |
| `allowedDomains` | 表示を許可するドメイン。コンマで区切る。空の場合は、すべてのドメインを許可する | いいえ |
| `frameTitle` | スクリーン リーダーが読み上げるページのタイトル。空の場合は、URL のドメインを使用する | いいえ |

幅と高さには、[新しいタブで開く] の行も含まれます。幅が表示領域より大きい場合は、表示領域の幅に合わせます。

### 許可するドメインの指定

`allowedDomains` には、`www.example.com, *.example.org` のように指定します。

- `www.example.com`: このドメインだけを許可します。
- `*.example.org`: `a.example.org` などのサブドメインを許可します。`example.org` は含まれません。

`https://` やパスを含む値は無視されます。有効な値が 1 つもない場合は、どのページも表示されません。

利用者が URL を入力するアプリでは、`allowedDomains` を指定してください。

## 導入手順

1. キャンバスアプリで使用する場合は、[Power Platform 管理センター](https://admin.powerplatform.microsoft.com/)で環境を選択し、[設定] > [製品] > [機能] で [キャンバス アプリ用の Power Apps コンポーネント フレームワーク] をオンにします。項目名は、管理センターのバージョンによって異なる場合があります。モデル駆動型アプリだけで使用する場合、この操作は不要です。
2. `_Solutions/MyIframeSolution.zip` (マネージド ソリューション) をインポートします。
3. キャンバスアプリの場合は、Power Apps Studio の [挿入] > [コンポーネントをさらに取得] > [コード] で `MyIframe` を追加します。
4. モデル駆動型アプリの場合は、フォームで URL の列を選択し、コンポーネントに `MyIframe` を追加します。

`_Apps/MyComponents_20230905112434.zip` は、1.1.0 で作成したキャンバスアプリのサンプルです。

## 1.1.0 からの変更点

- `https://` で始まらない URL を表示しないようにしました。
- 表示できるドメインを制限する `allowedDomains` を追加しました。
- iframe に `sandbox` と `referrerpolicy` を設定しました。
- 幅と高さを省略できるようにしました。
- URL が変わったときだけ、ページを読み込み直すようにしました。
- ページのタイトル、読み込み中の表示、[新しいタブで開く] のリンク、エラー メッセージを追加しました。
- `urlValue` で、テキストと URL の両方の形式の列を使用できるようにしました。幅と高さでは、整数、10 進数、浮動小数点数の列を使用できます。

### 1.1.0 からの更新

`http://` のページを表示している場合や、URL が空のときに Bing が表示されることを前提にしている場合は、更新すると表示されなくなります。

ソリューションをインポートすると、モデル駆動型アプリには新しいバージョンが適用されます。キャンバスアプリは、Power Apps Studio で開いてコンポーネントを更新し、公開し直してください。

## 制限

- 埋め込みを禁止しているサイトは表示できません。コンポーネントでは検出できないため、空白やブラウザーのエラーが表示されます。その場合は、[新しいタブで開く] を選択してください。
- `allowedDomains` で確認するのは、指定した URL だけです。表示したページからのリンクやリダイレクトの移動先は確認しません。
- 埋め込んだページからは、ファイルのダウンロード、ダイアログの表示、アプリの画面全体の移動ができません。
- モデル駆動型アプリに同じ環境の Web リソースを表示する場合は、アプリと同じオリジンになるため、`sandbox` による制限は回避される可能性があります。信頼できる Web リソースだけを表示してください。

## ビルド

```powershell
npm ci
npm run build -- --buildMode production
```

ソリューションを新しく作成する場合は、開発者コマンド プロンプトで次のように実行します。

```powershell
mkdir MyIframeSolution
cd .\MyIframeSolution\
pac solution init --publisher-name YA --publisher-prefix ya
pac solution add-reference --path ..\

# リリース構成でビルドする
msbuild /t:build /restore /p:configuration=Release
```

マネージド ソリューションとして作成する場合は、`MyIframeSolution.cdsproj` の次のコメントを解除します。

```xml
  <!-- Solution Packager overrides, un-comment to use: SolutionPackagerType (Managed, Unmanaged, Both) -->
  <PropertyGroup>
    <SolutionPackageType>Managed</SolutionPackageType>
  </PropertyGroup>
```

## 参考にしたサンプル

- [IFRAME コンポーネント](https://learn.microsoft.com/ja-jp/power-apps/developer/component-framework/sample-controls/iframe-control)
- [IFrameControl](https://github.com/microsoft/PowerApps-Samples/tree/master/component-framework/IFrameControl) (microsoft/PowerApps-Samples)

---

Copyright (c) 2024 YA-androidapp(https://github.com/yzkn) All rights reserved.
