"""E2E-EC-00-A/B. These cases test the decision only, never a hosted environment."""

import pytest

from scripts.echocore_readiness import CHECKS, HTTP_RESULTS, PREVIEW_ORIGIN, PROJECT, evaluate

MAIN, DEVELOPMENT = "a" * 40, "b" * 40


@pytest.fixture
def evidence():
    record = {name: dict.fromkeys(fields, "PASS") for name, fields in CHECKS.items()}
    record.update(main=MAIN, development=DEVELOPMENT, checkout=DEVELOPMENT, project=PROJECT)
    record["PREVIEW"].update(
        sha=DEVELOPMENT,
        branch="celeste-eureka",
        environment="preview",
        project=PROJECT,
        build="one",
        aliasBuild="one",
        alias=PREVIEW_ORIGIN,
        anonymousRootHTTP=302,
        rootHTTP=200,
        healthHTTP=200,
        sessionHTTP=401,
        sameOriginHTTP=200,
        foreignOriginHTTP=403,
        loginHTTP=200,
        allowedReadHTTP=200,
        deniedActionHTTP=401,
    )
    return record


def test_no_release_prerequisite(evidence):
    assert evaluate(evidence, MAIN, DEVELOPMENT) == dict.fromkeys(CHECKS, "PASS")


@pytest.mark.parametrize("group", CHECKS)
def test_missing_check(evidence, group):
    del evidence[group]
    assert evaluate(evidence, MAIN, DEVELOPMENT)[group] == "NOT_RUN"


@pytest.mark.parametrize("group,field", [(k, v) for k, fields in CHECKS.items() for v in fields])
def test_incomplete_evidence(evidence, group, field):
    del evidence[group][field]
    assert evaluate(evidence, MAIN, DEVELOPMENT)[group] == "BLOCKED"


@pytest.mark.parametrize(
    "field,value",
    [
        ("sha", MAIN),
        ("environment", "production"),
        ("aliasBuild", "two"),
        ("branch", "main"),
        ("alias", "http://preview.example.org"),
        ("project", "other"),
        ("protected", "FAIL"),
        ("login", "FAIL"),
        ("sessionHTTP", 500),
        ("healthHTTP", 503),
        ("anonymousRootHTTP", 200),
        ("alias", "https://unrelated.example.org"),
        ("sameOriginHTTP", 403),
        ("foreignOriginHTTP", 200),
        ("loginHTTP", 403),
        ("deniedActionHTTP", 200),
        ("allowedReadHTTP", 401),
    ],
)
def test_wrong_or_failed_preview(evidence, field, value):
    evidence["PREVIEW"][field] = value
    assert evaluate(evidence, MAIN, DEVELOPMENT)["PREVIEW"] == "FAIL"


@pytest.mark.parametrize("action", ["crossReadDenied", "crossWriteDenied"])
def test_cross_environment_access(evidence, action):
    evidence["ISOLATION"][action] = "FAIL"
    assert evaluate(evidence, MAIN, DEVELOPMENT)["ISOLATION"] == "FAIL"


def test_stale_refs(evidence):
    assert evaluate(evidence, "c" * 40, DEVELOPMENT)["DEV"] == "FAIL"
    result = evaluate(evidence, MAIN, "d" * 40)
    assert result["DEV"] == result["PREVIEW"] == "FAIL"


@pytest.mark.parametrize("field", HTTP_RESULTS)
def test_missing_smoke_observation(evidence, field):
    del evidence["PREVIEW"][field]
    assert evaluate(evidence, MAIN, DEVELOPMENT)["PREVIEW"] == "BLOCKED"


def test_unpushed_checkout_cannot_borrow_preview(evidence):
    evidence["checkout"] = "c" * 40
    assert evaluate(evidence, MAIN, DEVELOPMENT)["PREVIEW"] == "BLOCKED"
