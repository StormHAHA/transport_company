from routers.menu import build_tree


def item(id_, parent, module=None, read=False):
    return {"id": id_, "parent_id": parent, "title": f"п{id_}", "module": module, "action": f"a{id_}",
            "read": read, "create": False, "update": False, "delete": False}


def test_only_readable_items_and_non_empty_groups():
    items = [
        item(1, None), item(2, None),
        item(101, 1, "refs", read=True), item(102, 1, "refs", read=False),
        item(201, 2, "data", read=False),
    ]
    tree = build_tree(items)
    assert [g["id"] for g in tree] == [1]
    assert [c["id"] for c in tree[0]["children"]] == [101]
    assert tree[0]["children"][0]["perm"]["read"] is True
