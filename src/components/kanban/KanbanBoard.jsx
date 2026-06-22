// KanbanBoard.js
import { useEffect } from "react";
import { motion } from "framer-motion";
import { useSelector, useDispatch } from "react-redux";
import KanbanColumn from "./KanbanColumn";
import {
  updateCandidateStatusThunk,
  updateCandidateStatusLocal,
  fetchCandidates,
} from "../../store/slices/candidateSlice";

const KanbanBoard = () => {
  const dispatch = useDispatch();
  const { filteredCandidates } = useSelector((state) => state.candidates);

  // Define columns based on the status enum
  const columns = [
    { id: "applied", title: "New Applications", color: "blue" },
    { id: "pending", title: "Pending Review", color: "yellow" },
    { id: "shortlisted", title: "Shortlisted", color: "green" },
    { id: "interview scheduled", title: "Interview Scheduled", color: "purple" },
    { id: "on hold", title: "On Hold", color: "gray" },
    { id: "hired", title: "Hired", color: "indigo" },
    { id: "rejected", title: "Rejected", color: "red" },
    { id: "withdrawn", title: "Withdrawn", color: "orange" },
  ];

  useEffect(() => {
    dispatch(fetchCandidates());
  }, [dispatch]);

  // Convert candidate.status to lowercase for filtering
  const getCandidatesByStatus = (status) =>
    filteredCandidates.filter(
      (candidate) => candidate.status.toLowerCase() === status
    );

   const handleDragEnd = (candidateId, newStatus) => {
    // Convert status to proper case for API
    let formattedStatus;
    switch(newStatus) {
      case "applied":
        formattedStatus = "Applied";
        break;
      case "interview scheduled":
        formattedStatus = "Interview Scheduled";
        break;
      case "on hold":
        formattedStatus = "On Hold";
        break;
      default:
        formattedStatus = newStatus.charAt(0).toUpperCase() + newStatus.slice(1);
    }
    // Optimistic update (optional)
    dispatch(
      updateCandidateStatusLocal({ id: candidateId, status: newStatus })
    );
    // Persist to DB
    dispatch(updateCandidateStatusThunk({ id: candidateId, status: newStatus }));
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-4 h-full pb-6"
    >
      {columns.map((column) => (
        <KanbanColumn
          key={column.id}
          column={column}
          candidates={getCandidatesByStatus(column.id)}
          onDragEnd={(candidateId) => handleDragEnd(candidateId, column.id)}
        />
      ))}
    </motion.div>
  );
};

export default KanbanBoard;