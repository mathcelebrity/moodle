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

namespace block_mathcelebrity\privacy;

/**
 * Tests of the privacy provider.
 *
 * @package    block_mathcelebrity
 * @copyright  2026 MathCelebrity LLC
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
#[\PHPUnit\Framework\Attributes\CoversClass(provider::class)]
final class provider_test extends \core_privacy\tests\provider_testcase {
    /**
     * The external service and every kind of data are described with an existing text.
     *
     * @covers \block_mathcelebrity\privacy\provider
     */
    public function test_metadata(): void {
        $items = provider::get_metadata(new \core_privacy\local\metadata\collection('block_mathcelebrity'))->get_collection();

        $this->assertCount(1, $items);
        $this->assertInstanceOf(\core_privacy\local\metadata\types\external_location::class, $items[0]);
        $this->assertSame(['problem', 'siteaddress', 'technical'], array_keys($items[0]->get_privacy_fields()));
        foreach ([$items[0]->get_summary(), ...array_values($items[0]->get_privacy_fields())] as $string) {
            $this->assertTrue(get_string_manager()->string_exists($string, 'block_mathcelebrity'), $string);
        }
    }

    /**
     * No context holds data of a user.
     *
     * @covers \block_mathcelebrity\privacy\provider
     */
    public function test_no_contexts(): void {
        $this->resetAfterTest();
        $user = $this->getDataGenerator()->create_user();
        $this->assertCount(0, provider::get_contexts_for_userid($user->id));
    }
}
