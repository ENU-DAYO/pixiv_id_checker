window.checkPage = async (pageArg = null) => {
  try {
    let uid = window.location.pathname.match(/\/users\/(\d+)/)?.[1] || 
              (window.pixiv && window.pixiv.user && window.pixiv.user.id) ||
              (window.pixiv && window.pixiv.context && window.pixiv.context.userId);

    if (!uid) {
      console.error("エラー: ユーザーIDが見つかりませんでした。ブックマークページを開いていますか?");
      return;
    }

    let page = pageArg;
    if (!page) {
        const urlParams = new URLSearchParams(window.location.search);
        page = parseInt(urlParams.get('p')) || 1;
    }

    const limit = 48;
    const offset = (page - 1) * limit;

    console.log(`ユーザーID: ${uid} | ${page}ページ目 (offset: ${offset}) を解析中...`);

    const response = await fetch(`/ajax/user/${uid}/illusts/bookmarks?tag=&offset=${offset}&limit=${limit}&rest=show`);
    
    if (!response.ok) {
        throw new Error(`データ取得失敗: ${response.status}`);
    }

    const json = await response.json();
    const works = json.body && json.body.works ? json.body.works : [];

    if (works.length === 0) {
      console.warn(`⚠️ ${page}ページ目に作品データが見つかりませんでした。ページ数が多すぎる可能性があります。`);
      return;
    }

    const tableData = works.map((work, index) => ({
      'No.': offset + index + 1, 
      'ページ内順': index + 1,    
      'ID': work.id,
      'タイトル': work.title,
      '作者': work.userName,
      '状態': (work.isMasked || !work.url) ? '⚠️閲覧不可/削除' : '公開中' 
    }));

    console.group(`📄 ブックマーク ${page}ページ目の解析結果`);
    console.table(tableData);
    console.log(`別のページを調べたい場合は checkPage(ページ数) と入力してください。例: checkPage(8)`);
    console.groupEnd();

  } catch (e) {
    console.error("実行中にエラーが発生しました:", e);
  }
};

checkPage();