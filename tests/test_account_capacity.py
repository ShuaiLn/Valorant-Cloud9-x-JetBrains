from benchmarks.account_capacity import available, band, calculate, cpu_budget, load, local_row


def test_shared_account_preserves_reserve_and_stops_at_exhaustion():
    assert cpu_budget([41, 14400]) == (4320, 10039)
    assert cpu_budget([10081, 14400]) == (4320, 0)
    assert available([6, 5]) == 0
    assert [band(x, 100) for x in (69, 70, 85, 96, 101)] == [
        "normal",
        "prefer cache",
        "prioritize active jobs",
        "suspend optional work",
        "over quota",
    ]


def test_cold_capacity_by_size_and_incomplete_sample_exclusion():
    report = calculate()
    assert report["mandatory"]
    assert report == load("account-capacity")
    rows = report["local"]
    assert [r["cpu_capacity"] for r in rows] == [4297, 1690, 1434, 629, 5814, 2795, 1392, 967]
    assert [sum(r["scenarios"][i]["eligible_pass"] for r in rows) for i in range(3)] == [7, 7, 6]
    assert rows[-1]["observed"] == [9, 10] and not rows[-1]["complete"]
    for row in rows:
        cap = row["cpu_capacity"]
        assert cap * row["mean_cpu"] <= 10039 < (cap + 1) * row["mean_cpu"]


def test_other_projects_can_constrain_service_before_cpu():
    account = load("dashboard")
    account["supabase"]["edge_invocations"] = [499999, 500000]
    row = local_row(load("capacity")["local"][0], account)
    assert row["ceiling_with_work_limits"] == 0
    assert not row["scenarios"][0]["eligible_pass"]


def test_hosted_mix_separates_billing_and_body_bytes():
    workloads = calculate()["preview_model"]
    assert all(all(s["checks"].values()) for s in workloads)
    stretch = workloads[-1]["estimates"]
    assert stretch["calls"] == 46000 and stretch["relays"] == 2000
    assert stretch["query_tcp_bytes"] == 68694500
    assert stretch["logical_reference_bytes"] == 70968000
    assert stretch["row_bytes"] == 1333000
    assert stretch["process_s"] < 4320
