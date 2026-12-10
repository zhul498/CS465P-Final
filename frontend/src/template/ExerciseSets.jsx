const ExerciseSets = function ExerciseSets({
  sets = [],
  onEdit,
  onDelete,
  disabled = false,
}) {
  // Group by exercise while preserving the original order of groups and each group's sets.
  // This lets the detail view stay compact without changing the order sets were logged.
  const groups = sets.reduce((result, set) => {
    if (!result.has(set.exercise_id)) {
      result.set(set.exercise_id, {
        id: set.exercise_id,
        name: set.exercise,
        sets: [],
      });
    }

    result.get(set.exercise_id).sets.push(set);
    return result;
  }, new Map());

  if (sets.length === 0) {
    return <p>No sets added yet</p>;
  }

  return (
    <div className="exercise-groups">
      {Array.from(groups.values()).map((group) => (
        <details key={group.id} className="exercise-group">
          <summary className="exercise-group-summary">
            <span className="exercise-group-name">{group.name}</span>

            <span className="exercise-group-count">
              {group.sets.length} {group.sets.length === 1 ? 'set' : 'sets'}
            </span>
          </summary>

          <div
            className="table-scroll"
            role="region"
            aria-label={`${group.name} sets`}
            tabIndex={0}
          >
            <table className="sets-table">
              <thead>
                <tr>
                  <th scope="col">Set</th>
                  <th scope="col">Weight (lb)</th>
                  <th scope="col">Reps</th>
                  <th scope="col">Actions</th>
                </tr>
              </thead>

              <tbody>
                {group.sets.map((set, index) => (
                  <tr key={set.id}>
                    <th scope="row">Set {index + 1}</th>
                    <td>{set.weight}</td>
                    <td>{set.reps}</td>

                    <td>
                      <div className="row-actions">
                        <button
                          type="button"
                          className="button-small"
                          aria-label={`Edit ${group.name} set ${index + 1}`}
                          onClick={() => onEdit(set)}
                          disabled={disabled}
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          className="button-small button-danger"
                          aria-label={`Delete ${group.name} set ${index + 1}`}
                          onClick={() => onDelete(set)}
                          disabled={disabled}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
      ))}
    </div>
  );
};

export default ExerciseSets;
