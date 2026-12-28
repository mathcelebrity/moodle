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

/**
 * The MathCelebrity math solver in a course block.
 *
 * @package    block_mathcelebrity
 * @copyright  2026 MathCelebrity LLC
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
class block_mathcelebrity extends block_base {
    /**
     * Sets the title.
     */
    public function init() {
        $this->title = get_string('pluginname', 'block_mathcelebrity');
    }

    /**
     * The block belongs on course pages, not on activities such as quizzes.
     *
     * @return array
     */
    public function applicable_formats() {
        return [
            'all' => false,
            'course-view' => true,
        ];
    }

    /**
     * Returns the solver. It stays empty on every page that is not a course page, also when
     * the block was set to appear on any page of the course.
     *
     * @return stdClass
     */
    public function get_content() {
        if ($this->content !== null) {
            return $this->content;
        }

        $this->content = new stdClass();
        $this->content->text = '';
        $this->content->footer = '';

        if (!preg_match('/^course-view(-|$)/', $this->page->pagetype)) {
            return $this->content;
        }
        if (!isloggedin() || !has_capability('moodle/block:view', $this->context)) {
            return $this->content;
        }

        $this->content->text = $this->page->get_renderer('core')->render_from_template('block_mathcelebrity/widget', [
            'uniqid' => html_writer::random_id('block-mathcelebrity-'),
        ]);

        return $this->content;
    }
}
