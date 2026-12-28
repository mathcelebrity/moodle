<?php
// Test data for the browser test. Usage: php setup.php /path/to/config.php [second-block]
define('CLI_SCRIPT', true);
require($argv[1]);
require_once($CFG->dirroot . '/course/lib.php');
require_once($CFG->dirroot . '/user/lib.php');
require_once($CFG->libdir . '/enrollib.php');

if (($argv[2] ?? '') === 'second-block') {
    // A second block on the same page, which a course editor cannot add by hand.
    $block = $DB->get_record('block_instances', ['blockname' => 'mathcelebrity'], '*', MUST_EXIST);
    unset($block->id);
    context_block::instance($DB->insert_record('block_instances', $block));
    purge_all_caches();
    exit(0);
}

set_config('noemailever', 1);
set_config('noreplyaddress', 'noreply@example.com');
set_config('debug', 32767);
set_config('debugdisplay', 1);
$course = create_course((object) ['fullname' => 'Private Algebra Course', 'shortname' => 'ALG-PRIVATE', 'category' => 1, 'format' => 'topics', 'numsections' => 3]);
$roles = ['teacher' => 'editingteacher', 'student' => 'student', 'outsider' => null];
foreach ($roles as $name => $role) {
    $id = user_create_user((object) ['username' => $name, 'password' => 'Test-pass-1!', 'firstname' => ucfirst($name), 'lastname' => 'Testperson',
        'email' => $name . '@example.com', 'confirmed' => 1, 'mnethostid' => $CFG->mnet_localhost_id, 'policyagreed' => 1]);
    if ($role) {
        enrol_try_internal_enrol($course->id, $id, $DB->get_field('role', 'id', ['shortname' => $role]));
    }
    set_user_preference('auth_forcepasswordchange', 0, $id);
}
$DB->set_field('tool_usertours_tours', 'enabled', 0);
purge_all_caches();
echo $course->id;
