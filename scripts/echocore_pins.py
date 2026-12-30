"""Check both sides of each EchoCore transition before evaluating historical evidence."""

import json
from pathlib import Path

from scripts.validate import require

PIN = "aefc0ddb4e4d81677b228440a271bc5187249c9489daae0d2acc37ba3936f21a"


ENTRY_PIN = "dc6a19eab0990a862a74ce1fe0203126427a9f9681de08570bd6aa6537668cf8"


ACTIVITY_PIN = "497fe0e1ccc6ec637f3cd67f158eb5b6660f76c6b906a7f01be7926d54383edb"


SELECTION_PIN = "c5e36425c29782416914e069ecb5ca35478f2b85100dc90ac2e99c25683c9db5"


REPLAY_PIN = "2f468fa1a5a608c6b988172c94c8ebe2d4066dd496621fbc0fe7d477205aa2cf"


SPATIAL_PIN = "944ca56a714d8a98d73d274596c7840701d70e5d00ab14dcec0c9f0feb14edbe"


GITIGNORE_PIN = "9492bc24a19ecdb66d1616bd65dbf8769e883b0c2f68275164c0150aebbb65d7"


CORRECTION_PIN = "3e3e8174e724d2a4418fdf61b435897c4375285774e43773ab65f0fcbc22c1b3"


POST_C8_PIN = "d01b27f923f2f8fb11ff9be06478ab6e435c72286b629f4778c37ac9366b6c55"


FINDINGS_PIN = "cf86e4d67fc50559e34a378eb01de8eb003fc68d043092c4c29e7b3df5c00fb0"


INTELLIGENCE_PIN = "63f237abfb6fb1576d0128b510b344c3d7cb29354210063a9a11772ca5f50ab8"


SIMULATION_PIN = "ac032166ab4dcc5069791a253b19d22acd9be1d0c87e56aaa2f7c2dba2087cfe"


BRIEFING_PIN = "2fbee554f89876e8a55089e01d60b36fa90dd2e4cca0fb38b05288cee90d9cb3"


MANAGEMENT_PIN = "eac54ea4b439a1ed53dc130ac6d0caff173d914e56d6b21223bd077c2a36c141"

ACCEPTANCE_PIN = "1a969e73cbf67ad8507519b8c1ffb481d34f8917ae4fcbe292d63550a520bbf0"
PREPARATION_PIN = "803cebeccec728f73dfa728af3efe0f532b160dd2d36d6c48e76e178d90a3fb6"
GRID_SOURCE_PIN = "15953868bdf022ae2ccb3fed04e69212662a0b65caa816d72bfb772684252a78"


ANALYSIS_PIN = "28216163f8f6b7de4e28429e216c100ccfe24514549dfc6065da02372b2ea566"


LIFECYCLE_PIN = "23a757f3870ff5648c8508afe70cb1bf2d16fe6cfcaa75ac199a1a957973c050"


SP00_PIN = "5950b21e861547c4f25cde28ae8c826e3299108fefeddbbf1b1576d1fe16cef4"


SP003_PIN = "dbfd0b55ee558b6b4c3c82ebdb90cbc11bdff99564106a16a679e56402e74521"


def checked_predecessor():
    from scripts.revision import sha

    overlay = Path("docs/echocore/3.2/changes-001.json")
    require(sha(overlay) == PIN, "EC-01 change record drift")
    latest = overlay.with_name("changes-002.json")
    require(sha(latest) == ENTRY_PIN, "EC-02 change record drift")
    ledger = overlay.with_name("changes-004.json")
    require(sha(ledger) == ACTIVITY_PIN, "EC-04 change record drift")
    update = overlay.with_name("changes-003.json")
    require(sha(update) == SELECTION_PIN, "EC-03 change record drift")
    final = overlay.with_name("changes-006.json")
    require(sha(final) == REPLAY_PIN, "EC-06 change record drift")
    current = overlay.with_name("changes-007.json")
    require(sha(current) == SPATIAL_PIN, "EC-07 change record drift")
    maintenance = overlay.with_name("changes-gitignore-001.json")
    require(sha(maintenance) == GITIGNORE_PIN, "Git ignore change record drift")
    ignore = json.loads(maintenance.read_bytes())[".gitignore"]
    require(sha(".gitignore") == ignore["current"], "Git ignore input drift")

    delta = Path("docs/echocore/3.3/changes-c8-001.json")
    require(sha(delta) == CORRECTION_PIN, "Correction record drift")
    post = delta.with_name("changes-post-c8-001.json")
    require(sha(post) == POST_C8_PIN, "Post-C8 record drift")
    findings = delta.with_name("changes-ec05-001.json")
    require(sha(findings) == FINDINGS_PIN, "EC-05 transition drift")
    intelligence = delta.with_name("changes-ec08-001.json")
    require(sha(intelligence) == INTELLIGENCE_PIN, "EC-08 transition drift")
    simulation = delta.with_name("changes-ec09-001.json")
    require(sha(simulation) == SIMULATION_PIN, "EC-09 transition drift")
    briefing = delta.with_name("changes-ec10-001.json")
    require(sha(briefing) == BRIEFING_PIN, "EC-10 transition drift")
    management = delta.with_name("changes-ec11-001.json")
    require(sha(management) == MANAGEMENT_PIN, "EC-11 transition drift")
    acceptance = delta.with_name("changes-ec12-001.json")
    require(sha(acceptance) == ACCEPTANCE_PIN, "EC-12 transition drift")
    preparation = delta.with_name("changes-preparation-001.json")
    require(sha(preparation) == PREPARATION_PIN, "Preparation transition drift")
    retrieval = delta.with_name("changes-grid-source-001.json")
    require(sha(retrieval) == GRID_SOURCE_PIN, "GRID source transition drift")
    analysis = delta.with_name("changes-analysis-001.json")
    require(sha(analysis) == ANALYSIS_PIN, "Analysis transition drift")
    lifecycle = delta.with_name("changes-grid-lifecycle-001.json")
    require(sha(lifecycle) == LIFECYCLE_PIN, "Lifecycle transition drift")
    correction = Path("docs/echocore/spark/changes-sp00-002.json")
    require(sha(correction) == SP00_PIN, "SP-00 transition drift")
    latest_sp = correction.with_name("changes-sp00-003.json")
    require(sha(latest_sp) == SP003_PIN, "SP-00 remediation record drift")


    assets = latest_sp.with_name("changes-public-assets-001.json")
    require(sha(assets) == "92a2accfa469f78e5fda64289bd918aa01ec2907d54a3c0ac121692a7c6d7426", "Public asset transition drift")
    asset_changes = json.loads(assets.read_bytes())
    portraits = assets.with_name("changes-public-assets-002.json")
    require(sha(portraits) == "03f34208b88ada9e5437c3f26615ab6530e5803b0460d31ab683a5bbae79c37a", "Portrait transition drift")
    portrait_changes = json.loads(portraits.read_bytes())
    for name, change in portrait_changes.items():
        require(asset_changes[name]["current"] == change["prior"], "Portrait predecessor drift " + name)
    for name, change in asset_changes.items():
        expected = portrait_changes.get(name, change)["current"]
        require(sha(name) == expected, "Public asset input drift " + name)

    def before_assets(path):
        name = Path(path).as_posix()
        return asset_changes[name]["prior"] if name in asset_changes else sha(path)

    integrated_delivery = latest_sp.with_name("changes-sp14.json")
    require(sha(integrated_delivery) == "3b81d8d0de878604cc34dedecfb6608546227d7168507968426018d5723ec64a", "SP-14 transition drift")
    integrated_changes = json.loads(integrated_delivery.read_bytes())
    for name, change in integrated_changes.items():
        require(before_assets(name) == change["current"], "SP-14 input drift " + name)

    def before_integrated(path):
        name = Path(path).as_posix()
        return integrated_changes[name]["prior"] if name in integrated_changes else before_assets(path)

    interface_delivery = latest_sp.with_name("changes-sp13.json")
    require(sha(interface_delivery) == "9abd9524f365a2beb0da08200a3e263a3a8e7c12c748eb292d36cbb6de4e96d4", "SP-13 transition drift")
    interface_changes = json.loads(interface_delivery.read_bytes())
    for name, change in interface_changes.items():
        require(before_integrated(name) == change["current"], "SP-13 input drift " + name)

    def before_interface(path):
        name = Path(path).as_posix()
        return interface_changes[name]["prior"] if name in interface_changes else before_integrated(path)

    utility_delivery = latest_sp.with_name("changes-sp12.json")
    require(sha(utility_delivery) == "9019be5fe07ae77f3299129d49930f094a1b951fc1de2ade9d17b662d32450c6", "SP-12 transition drift")
    utility_changes = json.loads(utility_delivery.read_bytes())
    for name, change in utility_changes.items():
        require(before_interface(name) == change["current"], "SP-12 input drift " + name)

    def before_utility(path):
        name = Path(path).as_posix()
        return utility_changes[name]["prior"] if name in utility_changes else before_interface(path)

    tend_delivery = latest_sp.with_name("changes-sp11-tend.json")
    require(sha(tend_delivery) == "db12924af92cc28aefa5dc645e87aca65b75b8d31d62818e5cccade7a800dccc", "SP-11 AT-TEND transition drift")
    tend_changes = json.loads(tend_delivery.read_bytes())
    for name, change in tend_changes.items():
        require(before_utility(name) == change["current"], "SP-11 AT-TEND input drift " + name)

    def before_tend(path):
        name = Path(path).as_posix()
        return tend_changes[name]["prior"] if name in tend_changes else before_utility(path)

    advanced_delivery = latest_sp.with_name("changes-sp11.json")
    require(sha(advanced_delivery) == "e9688f31d75d130bbcb915b795238b15d075909ac29da1154da8a5c7afe477c5", "SP-11 transition drift")
    advanced_changes = json.loads(advanced_delivery.read_bytes())
    for name, change in advanced_changes.items():
        require(before_tend(name) == change["current"], "SP-11 input drift " + name)

    def before_advanced(path):
        name = Path(path).as_posix()
        return advanced_changes[name]["prior"] if name in advanced_changes else before_tend(path)

    operator_delivery = latest_sp.with_name("changes-sp10.json")
    require(sha(operator_delivery) == "7d8d8ea3ae3d5950c33b77de34b38d64131679812e35e19d57499ba6552c3e47", "SP-10 transition drift")
    operator_changes = json.loads(operator_delivery.read_bytes())
    for name, change in operator_changes.items():
        require(before_advanced(name) == change["current"], "SP-10 input drift " + name)

    def before_operator(path):
        name = Path(path).as_posix()
        return operator_changes[name]["prior"] if name in operator_changes else before_advanced(path)

    match_delivery = latest_sp.with_name("changes-sp09.json")
    require(sha(match_delivery) == "b75cae5cc94dfee4736de303baa3a41e78d8c6a522b07b7083bbbe59170a68e4", "SP-09 transition drift")
    match_changes = json.loads(match_delivery.read_bytes())
    for name, change in match_changes.items():
        require(before_operator(name) == change["current"], "SP-09 input drift " + name)

    def before_match(path):
        name = Path(path).as_posix()
        return match_changes[name]["prior"] if name in match_changes else before_operator(path)

    strip_delivery = latest_sp.with_name("changes-sp08.json")
    require(sha(strip_delivery) == "17a83b504aece627e902851861cf88104fceb0cb63932642df059d189625fc90", "SP-08 transition drift")
    strip_changes = json.loads(strip_delivery.read_bytes())
    for name, change in strip_changes.items():
        require(before_match(name) == change["current"], "SP-08 input drift " + name)

    def before_strip(path):
        name = Path(path).as_posix()
        return strip_changes[name]["prior"] if name in strip_changes else before_match(path)

    radar_delivery = latest_sp.with_name("changes-sp07.json")
    require(sha(radar_delivery) == "13107da8fa8006d939243b08e9575c2ef3b3f2d2d02bdebb8861c122e699fcf3", "SP-07 transition drift")
    radar_changes = json.loads(radar_delivery.read_bytes())
    for name, change in radar_changes.items():
        require(before_strip(name) == change["current"], "SP-07 input drift " + name)

    def before_radar(path):
        name = Path(path).as_posix()
        return radar_changes[name]["prior"] if name in radar_changes else before_strip(path)

    ui_delivery = latest_sp.with_name("changes-ui-001.json")
    require(sha(ui_delivery) == "6e0148bf0149f3f2fd0ba80533ee0417de517d14c1d76ebc0a77b18f785b0887", "Corrective UI transition drift")
    ui_changes = json.loads(ui_delivery.read_bytes())
    for name, change in ui_changes.items():
        require(before_radar(name) == change["current"], "Corrective UI input drift " + name)

    def before_ui(path):
        name = Path(path).as_posix()
        return ui_changes[name]["prior"] if name in ui_changes else before_radar(path)

    tactical_delivery = latest_sp.with_name("changes-sp06.json")
    require(sha(tactical_delivery) == "5d403d8aa1eb528cd833d06d8fa1528367ddddcd408b3f2d5e0d93ab047f8e8c", "SP-06 transition drift")
    tactical_changes = json.loads(tactical_delivery.read_bytes())
    for name, change in tactical_changes.items():
        require(before_ui(name) == change["current"], "SP-06 input drift " + name)

    def before_sp06(path):
        name = Path(path).as_posix()
        return tactical_changes[name]["prior"] if name in tactical_changes else before_ui(path)

    spatial_delivery = latest_sp.with_name("changes-sp05.json")
    require(sha(spatial_delivery) == "2c51a1e3493e5e08c3a8c6c79098a0285b11262d2b049e92aa1cdaeaf6ce55b8", "SP-05 transition drift")
    consumer_changes = json.loads(spatial_delivery.read_bytes())
    for name, change in consumer_changes.items():
        require(before_sp06(name) == change["current"], "SP-05 input drift " + name)

    def before_sp05(path):
        name = Path(path).as_posix()
        return consumer_changes[name]["prior"] if name in consumer_changes else before_sp06(path)

    wall = latest_sp.with_name("changes-sp04-wall.json")
    require(sha(wall) == "443374fa0c34ad0688a140f9d14a3821cf06639b0fd95995469fd040f08becbe", "SP-04 wall transition drift")
    wall_changes = json.loads(wall.read_bytes())
    for name, change in wall_changes.items():
        require(before_sp05(name) == change["current"], "SP-04 wall input drift " + name)

    def before_wall(path):
        name = Path(path).as_posix()
        return wall_changes[name]["prior"] if name in wall_changes else before_sp05(path)

    surface = latest_sp.with_name("changes-sp04.json")
    require(sha(surface) == "a0e41050bd2787b0f40ba113a42d67168462708f83ea933f16d5a7fd0e4e0755", "SP-04 transition drift")
    surface_changes = json.loads(surface.read_bytes())
    for name, change in surface_changes.items():
        require(before_wall(name) == change["current"], "SP-04 input drift " + name)

    def before_surface(path):
        name = Path(path).as_posix()
        return surface_changes[name]["prior"] if name in surface_changes else before_wall(path)

    replay = latest_sp.with_name("changes-sp03.json")
    require(sha(replay) == "53c4d5acab9d789bdf08304d7be88dad88d7934733c473dac684be551ad21820", "SP-03 transition drift")
    replay_changes = json.loads(replay.read_bytes())
    for name, change in replay_changes.items():
        require(before_surface(name) == change["current"], "SP-03 input drift " + name)

    def before_replay(path):
        name = Path(path).as_posix()
        return replay_changes[name]["prior"] if name in replay_changes else before_surface(path)

    dashboard = latest_sp.with_name("changes-sp02.json")
    require(sha(dashboard) == "845469dcf465c15c5e81e5d0cbdbeb48d9f2767959d1d14650a862fe5d212b2f", "SP-02 transition drift")
    dashboard_changes = json.loads(dashboard.read_bytes())
    for name, change in dashboard_changes.items():
        require(before_replay(name) == change["current"], "SP-02 input drift " + name)

    def before_dashboard(path):
        name = Path(path).as_posix()
        return dashboard_changes[name]["prior"] if name in dashboard_changes else before_replay(path)

    intent = latest_sp.with_name("changes-sp01c.json")
    require(sha(intent) == "58a54ec9662ff1a476949bf2885214e205235453d710564ac5ec0b39ddafd1e7", "SP-01C transition drift")
    intent_changes = json.loads(intent.read_bytes())
    for name, change in intent_changes.items():
        require(before_dashboard(name) == change["current"], "SP-01C input drift " + name)

    def before_intent(path):
        name = Path(path).as_posix()
        return intent_changes[name]["prior"] if name in intent_changes else before_dashboard(path)

    intake = latest_sp.with_name("changes-sp01b.json")
    require(sha(intake) == "ce7c715d5ddd638f74f216ad451ae857cf2285f2b4af2f9834557ba181a0b6e3", "SP-01B transition drift")
    intake_changes = json.loads(intake.read_bytes())
    for name, change in intake_changes.items():
        require(before_intent(name) == change["current"], "SP-01B input drift " + name)

    def before_intake(path):
        name = Path(path).as_posix()
        return intake_changes[name]["prior"] if name in intake_changes else before_intent(path)

    capacity = latest_sp.with_name("changes-sp01a.json")
    require(sha(capacity) == "32101122da3427dbc50348c5f4d8c6603a5482f39733bf36f3b51b9b4b5ccf4f", "SP-01A transition drift")
    capacity_changes = json.loads(capacity.read_bytes())
    for name, change in capacity_changes.items():
        require(before_intake(name) == change["current"], "SP-01A input drift " + name)

    def before_capacity(path):
        name = Path(path).as_posix()
        return capacity_changes[name]["prior"] if name in capacity_changes else before_intake(path)

    cleanup = json.loads(latest_sp.read_bytes())
    for name, change in cleanup.items():
        require(before_capacity(name) == change["current"], "SP-00 remediation input drift " + name)

    def before_cleanup(path):
        name = Path(path).as_posix()
        return cleanup[name]["prior"] if name in cleanup else before_capacity(path)

    signed_ticks = json.loads(correction.read_bytes())
    for name, change in signed_ticks.items():
        require(before_cleanup(name) == change["current"], "SP-00 input drift " + name)

    def before_sp00(path):
        name = Path(path).as_posix()
        return signed_ticks[name]["prior"] if name in signed_ticks else before_cleanup(path)

    lifecycle_changes = json.loads(lifecycle.read_bytes())
    for name, change in lifecycle_changes.items():
        require(before_sp00(name) == change["current"], "Lifecycle input drift " + name)

    def before_lifecycle(path):
        name = Path(path).as_posix()
        return lifecycle_changes[name]["prior"] if name in lifecycle_changes else before_sp00(path)

    analysis_changes = json.loads(analysis.read_bytes())
    for name, change in analysis_changes.items():
        require(before_lifecycle(name) == change["current"], "Analysis input drift " + name)

    def before_analysis(path):
        name = Path(path).as_posix()
        return analysis_changes[name]["prior"] if name in analysis_changes else before_lifecycle(path)

    grid = json.loads(retrieval.read_bytes())
    for name, change in grid.items():
        require(before_analysis(name) == change["current"], "GRID source input drift " + name)

    def prepared(path):
        name = Path(path).as_posix()
        return grid[name]["prior"] if name in grid else before_analysis(path)

    fixes = json.loads(preparation.read_bytes())
    for name, change in fixes.items():
        require(prepared(name) == change["current"], "Preparation input drift " + name)

    def ec12(path):
        name = Path(path).as_posix()
        return fixes[name]["prior"] if name in fixes else prepared(path)

    changes12 = json.loads(acceptance.read_bytes())
    for name, change in changes12.items():
        require(ec12(name) == change["current"], "EC-12 input drift " + name)

    def ec11(path):
        name = Path(path).as_posix()
        return changes12[name]["prior"] if name in changes12 else ec12(path)

    changes11 = json.loads(management.read_bytes())
    for name, change in changes11.items():
        require(ec11(name) == change["current"], "EC-11 input drift " + name)

    def ec10(path):
        name = Path(path).as_posix()
        return changes11[name]["prior"] if name in changes11 else ec11(path)

    changes10 = json.loads(briefing.read_bytes())
    for name, change in changes10.items():
        require(ec10(name) == change["current"], "EC-10 input drift " + name)

    def ec09(path):
        name = Path(path).as_posix()
        return changes10[name]["prior"] if name in changes10 else ec10(path)

    edits = json.loads(simulation.read_bytes())
    for name, change in edits.items():
        require(ec09(name) == change["current"], "EC-09 input drift " + name)

    def ec08(path):
        name = Path(path).as_posix()
        return edits[name]["prior"] if name in edits else ec09(path)

    details = json.loads(intelligence.read_bytes())
    for name, change in details.items():
        require(ec08(name) == change["current"], "EC-08 input drift " + name)

    def ec05(path):
        name = Path(path).as_posix()
        return details[name]["prior"] if name in details else ec08(path)

    additions = json.loads(findings.read_bytes())
    for name, change in additions.items():
        require(ec05(name) == change["current"], "EC-05 input drift " + name)

    def post_c8(path):
        name = Path(path).as_posix()
        return additions[name]["prior"] if name in additions else ec05(path)

    updates = json.loads(post.read_bytes())
    for name, change in updates.items():
        require(post_c8(name) == change["current"], "Post-C8 input drift " + name)

    def c8(path):
        name = Path(path).as_posix()
        return updates[name]["prior"] if name in updates else post_c8(path)

    corrections = json.loads(delta.read_bytes())
    for name, change in corrections.items():
        if change["current"] is None:
            require(not Path(name).exists() and change["prior"], "Retired input " + name)
        else:
            require(c8(name) == change["current"], "3.3 input drift " + name)

    def ec07(path):
        name = Path(path).as_posix()
        if name in corrections:
            return corrections[name]["prior"]
        if Path(path).as_posix() == ".gitignore":
            return ignore["prior"]
        return c8(path)

    spatial = json.loads(current.read_bytes())
    for name, entry in spatial.items():
        require(ec07(name) == entry["current"], "EC-07 input drift " + name)

    def ec06(path):
        name = Path(path).as_posix()
        if name in spatial:
            return spatial[name]["prior"]
        return ec07(path)

    replay = json.loads(final.read_bytes())
    for name, entry in replay.items():
        require(ec06(name) == entry["current"], "EC-06 input drift " + name)

    def ec03(path):
        name = Path(path).as_posix()
        if name in replay:
            return replay[name]["prior"]
        return ec06(path)

    selection = json.loads(update.read_bytes())
    for name, entry in selection.items():
        require(ec03(name) == entry["current"], "EC-03 input drift " + name)

    def ec04(path):
        name = Path(path).as_posix()
        if name in selection:
            return selection[name]["prior"]
        return ec03(path)

    activity = json.loads(ledger.read_bytes())
    for name, entry in activity.items():
        require(ec04(name) == entry["current"], "EC-04 input drift " + name)

    def ec02(path):
        name = Path(path).as_posix()
        if name in activity:
            return activity[name]["prior"]
        return ec04(path)

    entry_changes = json.loads(latest.read_bytes())
    for name, entry in entry_changes.items():
        require(ec02(name) == entry["current"], "EC-02 input drift " + name)

    def ec01(path):
        name = Path(path).as_posix()
        if name in entry_changes:
            return entry_changes[name]["prior"]
        return ec02(path)

    changes = json.loads(overlay.read_bytes())
    for name, entry in changes.items():
        require(ec01(name) == entry["current"], "EC-01 input drift " + name)

    def prior(path):
        name = Path(path).as_posix()
        if name in changes:
            return changes[name]["prior"]
        return ec01(path)

    return prior
