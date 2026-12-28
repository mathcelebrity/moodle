@block @block_mathcelebrity
Feature: MathCelebrity Math Assistant block
  In order to solve math problems inside a course
  As a teacher
  I need to add the block to my course and take it off again

  # The solver itself is on another website. These scenarios test only what Moodle shows.

  Background:
    Given the following "users" exist:
      | username | firstname | lastname | email                |
      | teacher1 | Terry     | Teacher  | teacher1@example.com |
      | student1 | Sam       | Student  | student1@example.com |
    And the following "courses" exist:
      | fullname | shortname |
      | Course 1 | C1        |
    And the following "course enrolments" exist:
      | user     | course | role           |
      | teacher1 | C1     | editingteacher |
      | student1 | C1     | student        |

  @javascript
  Scenario: A teacher adds the block, a student sees it, and the teacher deletes it
    Given I am on the "Course 1" course page logged in as teacher1
    And I turn editing mode on
    When I add the "MathCelebrity Math Assistant" block
    Then "iframe.block-mathcelebrity-frame[src='https://www.mathcelebrity.com/solver-widget.php']" "css_element" should exist in the "MathCelebrity Math Assistant" "block"
    And I am on the "Course 1" course page logged in as student1
    And I should see "Math problems submitted using this tool are sent to MathCelebrity for solving." in the "MathCelebrity Math Assistant" "block"
    And I should see "Open MathCelebrity math solver" in the "MathCelebrity Math Assistant" "block"
    And "MathCelebrity privacy policy" "link" should exist in the "MathCelebrity Math Assistant" "block"
    And I am on the "Course 1" course page logged in as teacher1
    And I turn editing mode on
    And I open the "MathCelebrity Math Assistant" blocks action menu
    And I click on "Delete MathCelebrity Math Assistant block" "link" in the "MathCelebrity Math Assistant" "block"
    And I click on "Delete" "button" in the "Delete block?" "dialogue"
    And I wait to be redirected
    And "MathCelebrity Math Assistant" "block" should not exist
