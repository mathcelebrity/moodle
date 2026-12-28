<?php
// This file is part of Moodle - http://moodle.org/
//
// Moodle is free software: you can redistribute it and/or modify
// it under the terms of the GNU General Public License as published by
// the Free Software Foundation, either version 3 of the License, or
// (at your option) any later version.
//
// Moodle is distributed in the hope that it will be useful,
// but WITHOUT ANY WARRANTY; without even the implied warranty of
// MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
// GNU General Public License for more details.
//
// You should have received a copy of the GNU General Public License
// along with Moodle.  If not, see <http://www.gnu.org/licenses/>.

namespace block_mathcelebrity;

/**
 * Tests of the MathCelebrity block.
 *
 * @package    block_mathcelebrity
 * @copyright  2026 MathCelebrity LLC
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
#[\PHPUnit\Framework\Attributes\CoversClass(\block_mathcelebrity::class)]
final class block_mathcelebrity_test extends \advanced_testcase {
    /**
     * Makes a block of a new course and puts it on a page of the given type.
     *
     * @param string $pagetype The page type.
     * @return \block_mathcelebrity
     */
    private function make_block(string $pagetype): \block_mathcelebrity {
        global $CFG;
        require_once($CFG->libdir . '/blocklib.php');

        $course = $this->getDataGenerator()->create_course();
        $record = $this->getDataGenerator()->create_block('mathcelebrity', [
            'parentcontextid' => \context_course::instance($course->id)->id,
        ]);
        $page = new \moodle_page();
        $page->set_course($course);
        $page->set_url('/course/view.php', ['id' => $course->id]);
        $page->set_pagetype($pagetype);
        return block_instance('mathcelebrity', $record, $page);
    }

    /**
     * A course page shows the hosted solver, the notice and the link, and nothing about the person.
     *
     * @covers \block_mathcelebrity
     */
    public function test_content_on_course_page(): void {
        $this->resetAfterTest();
        $user = $this->getDataGenerator()->create_user(['email' => 'pat.learner@example.com', 'lastname' => 'Learnerson']);
        $this->setUser($user);

        $text = $this->make_block('course-view-topics')->get_content()->text;

        $this->assertStringContainsString('data-src="https://www.mathcelebrity.com/solver-widget.php"', $text);
        $this->assertStringContainsString(get_string('disclosure', 'block_mathcelebrity'), $text);
        $this->assertStringContainsString(get_string('fallback', 'block_mathcelebrity'), $text);
        $this->assertStringNotContainsString('pat.learner@example.com', $text);
        $this->assertStringNotContainsString('Learnerson', $text);
        $this->assertStringNotContainsString(sesskey(), $text);
    }

    /**
     * Two blocks on one page have different ids.
     *
     * @covers \block_mathcelebrity
     */
    public function test_ids_are_unique(): void {
        $this->resetAfterTest();
        $this->setAdminUser();
        $ids = [];
        for ($i = 0; $i < 2; $i++) {
            preg_match('/id="(block-mathcelebrity-[^"]+)"/', $this->make_block('course-view-topics')->get_content()->text, $match);
            $ids[] = $match[1];
        }
        $this->assertNotEquals($ids[0], $ids[1]);
    }

    /**
     * The solver stays off quiz pages and other activities, also for a block that is set to appear on any page.
     *
     * @covers \block_mathcelebrity
     */
    public function test_no_content_elsewhere(): void {
        $this->resetAfterTest();
        $this->setAdminUser();
        foreach (['mod-quiz-attempt', 'mod-quiz-view', 'mod-assign-view', 'site-index', 'my-index'] as $pagetype) {
            $this->assertSame('', $this->make_block($pagetype)->get_content()->text, $pagetype);
        }
    }

    /**
     * Someone who is not signed in gets nothing.
     *
     * @covers \block_mathcelebrity
     */
    public function test_no_content_when_signed_out(): void {
        $this->resetAfterTest();
        $this->setUser(null);
        $this->assertSame('', $this->make_block('course-view-topics')->get_content()->text);
    }

    /**
     * The block can be added to course pages only.
     *
     * @covers \block_mathcelebrity
     */
    public function test_formats(): void {
        $formats = (new \ReflectionClass(\block_mathcelebrity::class))->newInstanceWithoutConstructor()->applicable_formats();
        $this->assertSame(['all' => false, 'course-view' => true], $formats);
    }
}
