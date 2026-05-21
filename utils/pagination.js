const parsePagination = (query) => {
    let page = parseInt(query.page, 10);
    let listSize = parseInt(query.list_size, 10);

    if (Number.isNaN(page) || page < 1) {
        page = 1;
    }

    if (Number.isNaN(listSize) || listSize < 1) {
        listSize = 10;
    }

    const offset = (page - 1) * listSize;

    return { page, listSize, offset };
};

module.exports = { parsePagination };
